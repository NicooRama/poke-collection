import ExcelJS from 'exceljs';
import axios from 'axios';
import {PokemonPokeballs} from "../pokemon-pokeballs/pokemonPokeballs.interface";
import {Pokeball} from "../pokeball/pokeball.interface";
import {logger} from "../core/logger";
import {Result} from "@consus/node-core";

const POKEMON_IMAGE_COL_INDEX = 0;
const START_POKEMON_BALL_IMAGE_COL_INDEX = 6;
const POKEMON_IMAGE_COL_WIDTH = 9;
const POKEBALL_IMAGE_COL_WIDTH = 12;
const IMAGE_ROW_HEIGHT = 50;

const ROW_HEIGHT_PX = Math.floor(IMAGE_ROW_HEIGHT * 96 / 72);
const POKEMON_IMAGE_SIZE_PX = Math.floor(ROW_HEIGHT_PX * 0.85);
const POKEBALL_IMAGE_SIZE_PX = Math.floor(POKEMON_IMAGE_SIZE_PX * 0.5);

// Excel Calibri 11 column width → px: charWidth * 7 + 5 (the +5 is per-column padding)
const colWidthToPx = (colWidth: number) => colWidth * 7 + 5;

const centerOffsetCols = (imageSizePx: number, colWidth: number) => {
    const cellWidthPx = colWidthToPx(colWidth);
    return Math.max(0, (cellWidthPx - imageSizePx) / 2) / cellWidthPx;
};
const centerOffsetRows = (imageSizePx: number) =>
    Math.max(0, (ROW_HEIGHT_PX - imageSizePx) / 2) / ROW_HEIGHT_PX;

const STATUS_COLORS: Record<string, string> = {
    owned:   'FFAAEEC2',
    shipped: 'FFFDF3D8',
    perfect: 'FFFFC16B',
};
const PENDING_COLOR  = 'FFF5A8A8';
const BOOL_TRUE_COLOR  = 'FFAAEEC2';
const BOOL_FALSE_COLOR = 'FFF5A8A8';

interface ExportRow {
    pokemonNumber: any;
    pokemonId: any;
    pokemonName: string;
    pokemonForm: string;
    imageUrl: string;
    gender: string;
    pokeballKey1: string;
    pokeballKey2: string;
    pokeballKey3: string;
    status: string;
    alpha: any;
    isFromGo: any;
    _hasEntry: boolean;
    [key: string]: any;
}

const findPokeballKeysForRow = (
    docs: PokemonPokeballs[],
    pokemonId: number,
    pokemonName: string,
    variant: 'normal' | 'shiny',
    gender: string | null,
    formName: string | null,
): string[] => {
  return docs.find(pokemonPokeball =>
      pokemonPokeball.pokemonId === pokemonId && pokemonPokeball.variant === variant &&
      pokemonPokeball.gender === (gender ?? 'male') && pokemonPokeball.formName === (formName ?? pokemonName)
  )?.pokeballKeys ?? [];
};

const buildRowsByVariant = (data: any): {
    normalRows: ExportRow[];
    shinyRows: ExportRow[];
    variantTypes: string[];
    pokeballs: Pokeball[];
} => {
    const variantTypes: string[] = (data.collection.variants || []).map((v: any) => v.type);
    const pokeballDocs: any[] = data.pokemonPokeballs || [];
    const pokeballs: Pokeball[] = data.pokeballs || [];
    const normalRows: ExportRow[] = [];
    const shinyRows: ExportRow[] = [];

    const makeRow = (
        pokemon: any,
        collectionEntry: any | null,
        pokeballKeys: string[],
        imageUrl: string,
        rowGender: string | null,
        rowForm: string | null,
    ): ExportRow => ({
        pokemonNumber: pokemon.number,
        pokemonId: pokemon.id,
        pokemonName: pokemon.name,
        pokemonForm: collectionEntry?.form || rowForm || '-',
        imageUrl,
        gender: collectionEntry?.gender || rowGender || 'male',
        pokeballKey1: pokeballKeys[0] || '',
        pokeballKey2: pokeballKeys[1] || '',
        pokeballKey3: pokeballKeys[2] || '',
        status: collectionEntry?.status || '',
        alpha: collectionEntry?.alpha ?? '',
        isFromGo: collectionEntry?.isFromGo ?? '',
        _hasEntry: collectionEntry !== null,
        ...Object.fromEntries(variantTypes.map(vt => [vt, collectionEntry?.variants?.[vt] || ''])),
    });

    for (const entry of data.pokemon) {
        const { pokemon, collectionEntries } = entry;

        const genders: (string | null)[] = pokemon.hasFemaleVariant ? ['male', 'female'] : [null];
        const forms: any[] = pokemon.forms?.length > 1 ? pokemon.forms : [null];

        for (const gender of genders) {
            for (const form of forms) {
                const isDefaultForm = form === null || form.name === pokemon.name;
                const formName: string | null = isDefaultForm ? null : form.name;

                const matchesGender = (e: any) =>
                    gender === null || (e.collectionEntry?.gender || null) === gender;

                const matchesForm = (e: any) => {
                    const ef = e.collectionEntry?.form || null;
                    return isDefaultForm ? !ef || ef === pokemon.name : ef === formName;
                };

                const normalEntry = collectionEntries.find((e: any) => e.collectionEntry?.variant !== 'shiny' && matchesGender(e) && matchesForm(e));
                const shinyEntry  = collectionEntries.find((e: any) => e.collectionEntry?.variant === 'shiny'  && matchesGender(e) && matchesForm(e));

                const normalImage = (isDefaultForm ? null : form.image?.normal) || pokemon.image?.normal || '';
                const shinyImage  = (isDefaultForm ? null : form.image?.shiny)  || pokemon.image?.shiny  || pokemon.image?.normal || '';

                const normalPokeballKeys = findPokeballKeysForRow(pokeballDocs, pokemon.id, pokemon.name, 'normal', gender, formName);
                const shinyPokeballKeys  = findPokeballKeysForRow(pokeballDocs, pokemon.id, pokemon.name,'shiny',  gender, formName);

                normalRows.push(makeRow(pokemon, normalEntry?.collectionEntry ?? null, normalPokeballKeys, normalImage, gender, formName));
                shinyRows.push(makeRow(pokemon, shinyEntry?.collectionEntry ?? null, shinyPokeballKeys, shinyImage, gender, formName));
            }
        }
    }

    return { normalRows, shinyRows, variantTypes, pokeballs };
};

const escapeCsvValue = (value: any): string => {
    if (value === null || value === undefined) return '';
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
};

const rowToArray = (row: ExportRow, variantTypes: string[]): any[] => [
    row.pokemonNumber, row.pokemonId, row.pokemonName, row.pokemonForm,
    row.imageUrl, row.gender,
    row.pokeballKey1, row.pokeballKey2, row.pokeballKey3,
    row.status, row.alpha, row.isFromGo,
    ...variantTypes.map(vt => row[vt]),
];

export const formatAsCsv = (data: any): string => {
    const { normalRows, shinyRows, variantTypes } = buildRowsByVariant(data);

    const headers = [
        'pokemonNumber', 'pokemonId', 'pokemonName', 'pokemonForm',
        'image', 'gender',
        'pokeballKey (1)', 'pokeballKey (2)', 'pokeballKey (3)',
        'status', 'alpha', 'isFromGo',
        ...variantTypes,
    ];

    const shinyOnlyRows = shinyRows.filter(r => r._hasEntry);
    const allRows = [...normalRows, ...shinyOnlyRows];

    const lines = [
        headers.map(escapeCsvValue).join(','),
        ...allRows.map(row => rowToArray(row, variantTypes).map(escapeCsvValue).join(',')),
    ];

    return lines.join('\n');
};

type ExcelImageExtension = 'png' | 'jpeg' | 'gif';

const detectImageExtension = (contentType: string, url: string): ExcelImageExtension | null => {
    const ct = (contentType || '').toLowerCase();
    if (ct.includes('png')) return 'png';
    if (ct.includes('jpeg') || ct.includes('jpg')) return 'jpeg';
    if (ct.includes('gif')) return 'gif';
    const u = (url || '').toLowerCase().split('?')[0];
    if (u.endsWith('.png')) return 'png';
    if (u.endsWith('.jpg') || u.endsWith('.jpeg')) return 'jpeg';
    if (u.endsWith('.gif')) return 'gif';
    return null; // unsupported (e.g. svg, webp)
};

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const BROWSER_IMAGE_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
};

const getRefererForUrl = (url: string): string | undefined => {
    try {
        const { origin, hostname } = new URL(url);
        if (hostname.includes('imgur.com')) return 'https://imgur.com/';
        return `${origin}/`;
    } catch {
        return undefined;
    }
};

const fetchImage = async (url: string): Promise<{ buffer: Buffer; extension: ExcelImageExtension } | null> => {
    if (!url) return null;
    const referer = getRefererForUrl(url);
    const headers = { ...BROWSER_IMAGE_HEADERS, ...(referer ? { Referer: referer } : {}) };
    try {
        const response = await axios.get(url, { responseType: 'arraybuffer', timeout: 8000, headers });
        const extension = detectImageExtension(String(response.headers['content-type'] || ''), url);
        if (!extension) return null;
        return { buffer: Buffer.from(response.data), extension };
    } catch (e: any) {
        logger.error('Failed to fetch image', {action: 'FETCHING_IMAGE', error: e?.message});
        return null;
    }
};

const fetchInBatches = async <T, R>(items: T[], fn: (item: T) => Promise<R>, batchSize = 20, delayBetweenBatchesMs = 0): Promise<R[]> => {
    const results: R[] = [];
    for (let i = 0; i < items.length; i += batchSize) {
        results.push(...await Promise.all(items.slice(i, i + batchSize).map(fn)));
        if (delayBetweenBatchesMs > 0 && i + batchSize < items.length) {
            await sleep(delayBetweenBatchesMs);
        }
    }
    return results;
};

const buildColumns = (variantTypes: string[]) => [
    { header: 'IMAGE',           key: 'image',          width: POKEMON_IMAGE_COL_WIDTH },
    { header: 'NUMBER',          key: 'pokemonNumber',  width: 12 },
    { header: 'ID',              key: 'pokemonId',      width: 12 },
    { header: 'NAME',            key: 'pokemonName',    width: 20 },
    { header: 'FORM',            key: 'pokemonForm',    width: 15 },
    { header: 'GENDER',          key: 'gender',         width: 10 },
    { header: 'POKEBALL 1',      key: 'pokeballKey1',   width: POKEBALL_IMAGE_COL_WIDTH },
    { header: 'POKEBALL 2',      key: 'pokeballKey2',   width: POKEBALL_IMAGE_COL_WIDTH },
    { header: 'POKEBALL 3',      key: 'pokeballKey3',   width: POKEBALL_IMAGE_COL_WIDTH },
    { header: 'ALPHA',           key: 'alpha',          width: 15  },
    { header: 'IS FROM GO',      key: 'isFromGo',       width: 15 },
    { header: 'STATUS',          key: 'status',         width: 15 },
    ...variantTypes.map(vt => ({ header: vt.toUpperCase(), key: vt, width: 12 })),
];

const applyFill = (cell: ExcelJS.Cell, argb: string) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb } } as ExcelJS.FillPattern;
};

const applyStatusStyle = (cell: ExcelJS.Cell, value: string) => {
    const argb = STATUS_COLORS[value] || PENDING_COLOR;
    applyFill(cell, argb);
    cell.value = '';
};

const applyBoolStyle = (cell: ExcelJS.Cell, value: any) => {
    const isEmpty = value === '' || value === null || value === undefined;
    const argb = isEmpty ? PENDING_COLOR : (value === true || value === 'true') ? BOOL_TRUE_COLOR : BOOL_FALSE_COLOR;
    applyFill(cell, argb);
    cell.value = '';
};

const formatPokemonName = (name: string) => {
    if(!name) return '-';
    const result = (name.charAt(0).toUpperCase() + name.slice(1)).replaceAll('-', ' ');
    if(result.trim()) {
        return result
    }
    return '-'
}

type PokemonImageMode = 'embed' | 'formula' | 'none';

const addSheet = async (
    workbook: ExcelJS.Workbook,
    sheetName: string,
    rows: ExportRow[],
    variantTypes: string[],
    pokeballs: Pokeball[],
    options: { pokemonImageMode?: PokemonImageMode; pokeballImageMode?: PokemonImageMode } = {},
) => {
    const { pokemonImageMode = 'embed', pokeballImageMode = 'embed' } = options;
    const worksheet = workbook.addWorksheet(sheetName);
    worksheet.columns = buildColumns(variantTypes);

    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD3D3D3' } } as ExcelJS.FillPattern;
    headerRow.height = 20;
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };

    const pokemonImages = pokemonImageMode === 'embed'
        ? await fetchInBatches(rows, row => fetchImage(row.imageUrl))
        : [];
    const pokeballImageKeys: Record<string, Buffer> = {};
    const pokeballUrls: Record<string, string> = {};
    pokeballs.forEach(pb => { if (pb.image) pokeballUrls[pb.key] = pb.image; });

    if (pokeballImageMode === 'embed') {
        try {
            logger.info('Fetching pokeballs images', {action: 'FETCHING_POKEBALLS', result: Result.IN_PROGRESS});
            const pokeballImages = await fetchInBatches(pokeballs, pb => fetchImage(pb.image));
            pokeballs.forEach((pokeball, i) => {
                const img = pokeballImages[i];
                if (img) {
                    pokeballImageKeys[pokeball.key] = img.buffer;
                }
            });
            logger.info('Fetching pokeballs images', {action: 'FETCHING_POKEBALLS', result: Result.SUCCESS});
        } catch (e) {
            logger.error('Fetching pokeballs images', {action: 'FETCHING_POKEBALLS', error: e});
        }
    }

    rows.forEach((row, idx) => {
        const excelRow = worksheet.addRow({
            image:         '',
            pokemonNumber: row.pokemonNumber,
            pokemonId:     row.pokemonId,
            pokemonName:   formatPokemonName(row.pokemonName),
            pokemonForm:   formatPokemonName(row.pokemonForm),
            gender:        row.gender.toUpperCase().charAt(0),
            pokeballKey1:  formatPokemonName(row.pokeballKey1),
            pokeballKey2:  formatPokemonName(row.pokeballKey2),
            pokeballKey3:  formatPokemonName(row.pokeballKey3),
            status:        row.status,
            alpha:         row.alpha,
            isFromGo:      row.isFromGo,
            ...Object.fromEntries(variantTypes.map(vt => [vt, row[vt]])),
        });
        excelRow.height = IMAGE_ROW_HEIGHT;
        excelRow.alignment = { vertical: 'middle', horizontal: 'center' };

        for (const key of ['pokeballKey1', 'pokeballKey2', 'pokeballKey3']) {
            excelRow.getCell(key).alignment = { vertical: 'bottom', horizontal: 'center' };
        }

        applyStatusStyle(excelRow.getCell('status'), row.status);

        applyBoolStyle(excelRow.getCell('alpha'), row.alpha);
        applyBoolStyle(excelRow.getCell('isFromGo'), row.isFromGo);

        for (const vt of variantTypes) {
            applyStatusStyle(excelRow.getCell(vt), row[vt]);
        }

        const rowIdx = idx + 1; // header is at 0-based index 0, data starts at 1

        if (pokemonImageMode === 'embed') {
            const pokemonImage = pokemonImages[idx];
            if (pokemonImage) {
                try {
                    const imageId = workbook.addImage({ buffer: pokemonImage.buffer, extension: pokemonImage.extension });
                    const colOffset = centerOffsetCols(POKEMON_IMAGE_SIZE_PX, POKEMON_IMAGE_COL_WIDTH);
                    const rowOffset = centerOffsetRows(POKEMON_IMAGE_SIZE_PX);
                    worksheet.addImage(imageId, {
                        tl: { col: POKEMON_IMAGE_COL_INDEX + colOffset, row: rowIdx + rowOffset } as any,
                        ext: { width: POKEMON_IMAGE_SIZE_PX, height: POKEMON_IMAGE_SIZE_PX },
                        editAs: 'oneCell',
                    });
                } catch (e) {
                    logger.error('Placing pokemon image', { action: 'PLACE_POKEMON_IMAGE', error: e });
                }
            }
        } else if (pokemonImageMode === 'formula' && row.imageUrl) {
            excelRow.getCell('image').value = {
                formula: `IMAGE("${row.imageUrl.replace(/"/g, '""')}")`,
            } as any;
        }

        const pokeballKeysForRow: [string, 'pokeballKey1' | 'pokeballKey2' | 'pokeballKey3'][] = [
            [row.pokeballKey1, 'pokeballKey1'],
            [row.pokeballKey2, 'pokeballKey2'],
            [row.pokeballKey3, 'pokeballKey3'],
        ];
        const pokeballKeys = pokeballKeysForRow.filter(([k]) => !!k);
        pokeballKeys.forEach(([pokeballKey, cellKey], i) => {
            if (pokeballImageMode === 'embed') {
                const imageBuffer = pokeballImageKeys[pokeballKey];
                if (imageBuffer === undefined) return;
                try {
                    const colOffset = centerOffsetCols(POKEBALL_IMAGE_SIZE_PX, POKEBALL_IMAGE_COL_WIDTH);
                    const rowOffset = centerOffsetRows(POKEBALL_IMAGE_SIZE_PX);
                    const imageId = workbook.addImage({ buffer: imageBuffer, extension: 'png' })
                    worksheet.addImage(imageId, {
                        tl: { col: START_POKEMON_BALL_IMAGE_COL_INDEX + i + colOffset, row: rowIdx + rowOffset } as any,
                        ext: { width: POKEBALL_IMAGE_SIZE_PX, height: POKEBALL_IMAGE_SIZE_PX },
                        editAs: 'oneCell',
                    });
                } catch (e) {
                    logger.error('Placing pokeball image', { action: 'PLACE_POKEBALL_IMAGE', error: e });
                }
            } else if (pokeballImageMode === 'formula') {
                const url = pokeballUrls[pokeballKey];
                if (!url) return;
                excelRow.getCell(cellKey).value = {
                    formula: `IMAGE("${url.replace(/"/g, '""')}")`,
                } as any;
            }
        });
    });
};

const sanitizeSheetName = (name: string): string =>
    name.replace(/[\\/?*[\]:]/g, '').slice(0, 28) || 'Collection';

export const formatAsXlsx = async (data: any): Promise<Buffer> => {
    const { normalRows, shinyRows, variantTypes, pokeballs } = buildRowsByVariant(data);
    const baseName = sanitizeSheetName(data.collection.name);

    const workbook = new ExcelJS.Workbook();
    await addSheet(workbook, `${baseName} - Normal`, normalRows, variantTypes, pokeballs);
    await addSheet(workbook, `${baseName} - Shiny`, shinyRows, variantTypes, pokeballs);

    return workbook.xlsx.writeBuffer() as Promise<Buffer>;
};

export const formatAsGsheet = async (data: any): Promise<Buffer> => {
    const { normalRows, shinyRows, variantTypes, pokeballs } = buildRowsByVariant(data);
    const baseName = sanitizeSheetName(data.collection.name);

    const workbook = new ExcelJS.Workbook();
    await addSheet(workbook, `${baseName} - Normal`, normalRows, variantTypes, pokeballs, { pokemonImageMode: 'formula', pokeballImageMode: 'embed' });
    await addSheet(workbook, `${baseName} - Shiny`, shinyRows, variantTypes, pokeballs, { pokemonImageMode: 'formula', pokeballImageMode: 'embed' });

    return workbook.xlsx.writeBuffer() as Promise<Buffer>;
};
