import * as fs from "fs";
import * as path from "path";
import {Types} from "mongoose";
import {ApiLogger, Result} from "@consus/node-core";
import {initPuppeteer} from "../shared/puppeteer.utils";
import {storageService} from "../shared/storage.service";
import {connectToMongo, disconnectFromMongo} from "../core/mongo";
import {createMatcher} from "./tomyMatcher";
import {TomyVariantService} from "./tomyVariant.service";
import {TomyRegion} from "./tomyVariant.interface";

const logger = new ApiLogger();
const ACTION = 'SCRAPE_TOMY_VARIANTS';

// 'dry'  -> crop + save locally + write a JSON report. No DB, no storage uploads.
// 'live' -> crop + upload each quadrant to the storage service + upsert in mongo.
const MODE: 'dry' | 'live' = process.env.TOMY_MODE === 'live' ? 'live' : 'dry';

const ALL_SECTIONS: { key: TomyRegion; url: string }[] = [
    {key: 'kanto', url: 'https://tomydatabase.weebly.com/'},
    {key: 'johto', url: 'https://tomydatabase.weebly.com/johto.html'},
    {key: 'hoenn', url: 'https://tomydatabase.weebly.com/hoenn.html'},
    {key: 'sinnoh', url: 'https://tomydatabase.weebly.com/sinnoh.html'},
    {key: 'unova', url: 'https://tomydatabase.weebly.com/unova.html'},
    {key: 'kalos', url: 'https://tomydatabase.weebly.com/kalos.html'},
    {key: 'alola', url: 'https://tomydatabase.weebly.com/alola.html'},
];

// Which sections to run. Defaults: only kanto in dry mode, all in live mode.
const requestedSections = process.env.TOMY_SECTIONS
    ? process.env.TOMY_SECTIONS.split(',').map(s => s.trim().toLowerCase())
    : MODE === 'dry'
        ? ['kanto']
        : ALL_SECTIONS.map(s => s.key);

const SECTIONS = ALL_SECTIONS.filter(s => requestedSections.includes(s.key));

const OUTPUT_DIR = path.resolve(__dirname, '../../tomy-output');

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const slugify = (s: string): string =>
    s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'figure';

interface GalleryItem {
    title: string;
    href: string; // may be relative to the section page
}

/**
 * Reads every gallery figure (caption + original-image url) from the current page.
 */
const extractGalleryItems = (page: any): Promise<GalleryItem[]> =>
    page.evaluate(() =>
        Array.from(document.querySelectorAll('img.galleryImage')).map((img: any) => {
            const a = img.closest('a');
            return {
                title: (a?.getAttribute('title') || '').trim(),
                href: a?.getAttribute('href') || img.getAttribute('src') || '',
            };
        }),
    );

/**
 * Loads a source image inside the page, splits it into its 2x2 quadrants and
 * trims the black border/gutter from each one. Returns 4 JPEG data URLs.
 * Runs in the browser so the canvas read is same-origin (no tainting).
 */
const cropQuadrants = (page: any, imageUrl: string): Promise<string[]> =>
    page.evaluate(async (url: string) => {
        const loadImg = (src: string): Promise<HTMLImageElement> =>
            new Promise((res, rej) => {
                const im = new Image();
                im.crossOrigin = 'anonymous';
                im.onload = () => res(im);
                im.onerror = () => rej(new Error('image load failed'));
                im.src = src;
            });

        const loadWithRetry = async (src: string): Promise<HTMLImageElement> => {
            try {
                return await loadImg(src);
            } catch {
                await new Promise(r => setTimeout(r, 1500));
                return loadImg(`${src}${src.includes('?') ? '&' : '?'}r=1`);
            }
        };

        const img = await loadWithRetry(url);
        const W = img.naturalWidth;
        const H = img.naturalHeight;
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, W, H).data;

        const lum = (x: number, y: number): number => {
            const i = (y * W + x) * 4;
            return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        };

        const DARK = 45;   // luminance below this counts as "black"
        const FRAC = 0.82; // a line is a border when this fraction of it is black

        const rowIsDark = (y: number, x0: number, x1: number): boolean => {
            let dark = 0;
            for (let x = x0; x < x1; x++) if (lum(x, y) < DARK) dark++;
            return dark / (x1 - x0) > FRAC;
        };
        const colIsDark = (x: number, y0: number, y1: number): boolean => {
            let dark = 0;
            for (let y = y0; y < y1; y++) if (lum(x, y) < DARK) dark++;
            return dark / (y1 - y0) > FRAC;
        };

        const trim = (x0: number, y0: number, x1: number, y1: number): number[] => {
            while (y0 < y1 && rowIsDark(y0, x0, x1)) y0++;
            while (y1 > y0 && rowIsDark(y1 - 1, x0, x1)) y1--;
            while (x0 < x1 && colIsDark(x0, y0, y1)) x0++;
            while (x1 > x0 && colIsDark(x1 - 1, y0, y1)) x1--;
            return [x0, y0, x1, y1];
        };

        const midX = Math.floor(W / 2);
        const midY = Math.floor(H / 2);
        const quads = [
            [0, 0, midX, midY],
            [midX, 0, W, midY],
            [0, midY, midX, H],
            [midX, midY, W, H],
        ];

        return quads.map(q => {
            const [x0, y0, x1, y1] = trim(q[0], q[1], q[2], q[3]);
            const w = Math.max(1, x1 - x0);
            const h = Math.max(1, y1 - y0);
            const out = document.createElement('canvas');
            out.width = w;
            out.height = h;
            out.getContext('2d')!.drawImage(canvas, x0, y0, w, h, 0, 0, w, h);
            return out.toDataURL('image/jpeg', 0.92);
        });
    }, imageUrl);

const dataUrlToBuffer = (dataUrl: string): Buffer =>
    Buffer.from(dataUrl.replace(/^data:image\/\w+;base64,/, ''), 'base64');

const processSection = async (
    section: { key: TomyRegion; url: string },
    page: any,
    match: (label: string) => any,
) => {
    logger.info(`Opening section [${section.key}] -> ${section.url}`, {action: ACTION, result: Result.IN_PROGRESS});
    await page.goto(section.url, {waitUntil: 'networkidle2'});
    await sleep(1000);

    let items = await extractGalleryItems(page);
    // Optional cap for quick smoke tests (e.g. TOMY_LIMIT=5).
    const limit = Number(process.env.TOMY_LIMIT);
    if (!isNaN(limit) && limit > 0) items = items.slice(0, limit);
    logger.info(`Found [${items.length}] figures in [${section.key}]`, {action: ACTION, result: Result.IN_PROGRESS});

    const sectionDir = path.join(OUTPUT_DIR, section.key);
    if (MODE === 'dry') fs.mkdirSync(sectionDir, {recursive: true});

    // Resume support: in live mode skip figures already uploaded for this region.
    const alreadyStored = MODE === 'live'
        ? await TomyVariantService.findStoredSourceUrls(section.key)
        : new Set<string>();
    let skipped = 0;

    const report: any[] = [];

    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const sourceImageUrl = new URL(item.href, section.url).toString();

        if (alreadyStored.has(sourceImageUrl)) {
            skipped++;
            continue;
        }

        const meta = match(item.title);

        let crops: string[];
        try {
            crops = await cropQuadrants(page, item.href);
        } catch (e) {
            logger.error(`[${section.key}] Could not crop [${item.title}] (${sourceImageUrl})`, {action: ACTION, error: e});
            continue;
        }

        let images: string[] = [];
        try {
            if (MODE === 'dry') {
                const baseName = `${String(i + 1).padStart(3, '0')}_${slugify(item.title)}`;
                images = crops.map((dataUrl, q) => {
                    const filePath = path.join(sectionDir, `${baseName}_q${q + 1}.jpg`);
                    fs.writeFileSync(filePath, dataUrlToBuffer(dataUrl));
                    return filePath;
                });
            } else {
                for (const dataUrl of crops) {
                    const name = new Types.ObjectId().toString();
                    const response = await storageService.uploadPokemonVariantImageByBase64(name, dataUrl);
                    images.push(response.data.previewLink);
                    await sleep(150);
                }
            }
        } catch (e) {
            logger.error(`[${section.key}] Could not store crops for [${item.title}]`, {action: ACTION, error: e});
            continue;
        }

        const record = {
            region: section.key,
            rawLabel: item.title,
            pokemonNumber: meta.pokemonNumber,
            pokemonName: meta.pokemonName,
            matched: meta.matched,
            formType: meta.formType,
            variantName: meta.variantName,
            sourceImageUrl,
            images,
        };

        if (MODE === 'live') {
            await TomyVariantService.upsert(record);
        }
        report.push(record);

        if ((i + 1) % 25 === 0 || i === items.length - 1) {
            logger.info(`[${section.key}] processed ${i + 1}/${items.length}`, {action: ACTION, result: Result.IN_PROGRESS});
        }
    }

    if (MODE === 'dry') {
        fs.writeFileSync(path.join(OUTPUT_DIR, `${section.key}.json`), JSON.stringify(report, null, 2));
    }

    const unmatched = report.filter(r => !r.matched).length;
    logger.info(
        `[${section.key}] done: ${report.length} processed, ${report.length - unmatched} matched, ${unmatched} unmatched, ${skipped} skipped (already stored)`,
        {action: ACTION, result: Result.SUCCESS},
    );
    return report;
};

const main = async () => {
    logger.info(`Starting Tomy scrape in [${MODE}] mode for sections [${SECTIONS.map(s => s.key).join(', ')}]`,
        {action: ACTION, result: Result.IN_PROGRESS});

    if (MODE === 'dry') fs.mkdirSync(OUTPUT_DIR, {recursive: true});
    if (MODE === 'live') await connectToMongo();

    logger.info('Building pokemon matcher from PokeAPI...', {action: ACTION, result: Result.IN_PROGRESS});
    const match = await createMatcher();

    const {browser, page} = await initPuppeteer();

    const all: any[] = [];
    try {
        for (const section of SECTIONS) {
            const report = await processSection(section, page, match);
            all.push(...report);
        }
    } finally {
        await browser.close();
        if (MODE === 'live') await disconnectFromMongo();
    }

    if (MODE === 'dry') {
        fs.writeFileSync(path.join(OUTPUT_DIR, 'summary.json'), JSON.stringify(all, null, 2));
        const unmatched = all.filter(r => !r.matched);
        logger.info(
            `All done. ${all.length} variants across ${SECTIONS.length} section(s). Unmatched: ${unmatched.length}. Output: ${OUTPUT_DIR}`,
            {action: ACTION, result: Result.SUCCESS},
        );
    } else {
        logger.info(`All done. Upserted ${all.length} variants into mongo.`, {action: ACTION, result: Result.SUCCESS});
    }
};

main().catch(e => {
    logger.error('Tomy scrape failed', {action: ACTION, error: e});
    process.exit(1);
});
