import ExcelJS from 'exceljs';
import axios from 'axios';

const IMAGE_COL_INDEX = 6;
const IMAGE_COL_WIDTH = 9;
const IMAGE_ROW_HEIGHT = 60;

interface ExportRow {
    pokemonNumber: any;
    pokemonId: any;
    pokemonName: string;
    pokemonForm: string;
    region: string;
    variant: string;
    imageUrl: string;
    gender: string;
    pokeballKey1: string;
    pokeballKey2: string;
    pokeballKey3: string;
    status: string;
    alpha: any;
    isFromGo: any;
    isFemale: any;
    [key: string]: any;
}

const buildRowsByVariant = (data: any): {
    normalRows: ExportRow[];
    shinyRows: ExportRow[];
    variantTypes: string[];
} => {
    const variantTypes: string[] = (data.collection.variants || []).map((v: any) => v.type);
    const normalRows: ExportRow[] = [];
    const shinyRows: ExportRow[] = [];

    const makeRow = (pokemon: any, collectionEntry: any | null, pokeballKeys: string[]): ExportRow => {
        const isShiny = collectionEntry?.variant === 'shiny';
        return {
            pokemonNumber: pokemon.number,
            pokemonId: pokemon.id,
            pokemonName: pokemon.name,
            pokemonForm: collectionEntry?.form || '',
            region: collectionEntry?.region || '',
            variant: collectionEntry?.variant || '',
            imageUrl: isShiny
                ? (pokemon.image?.shiny || pokemon.image?.normal || '')
                : (pokemon.image?.normal || ''),
            gender: collectionEntry?.gender || '',
            pokeballKey1: pokeballKeys[0] || '',
            pokeballKey2: pokeballKeys[1] || '',
            pokeballKey3: pokeballKeys[2] || '',
            status: collectionEntry?.status || '',
            alpha: collectionEntry?.alpha ?? '',
            isFromGo: collectionEntry?.isFromGo ?? '',
            isFemale: collectionEntry?.gender === 'female',
            ...Object.fromEntries(variantTypes.map(vt => [vt, collectionEntry?.variants?.[vt] || ''])),
        };
    };

    for (const entry of data.pokemon) {
        const { pokemon, collectionEntries } = entry;

        if (collectionEntries.length === 0) {
            normalRows.push(makeRow(pokemon, null, []));
        } else {
            for (const { collectionEntry, pokeballKeys } of collectionEntries) {
                const row = makeRow(pokemon, collectionEntry, pokeballKeys);
                if (collectionEntry.variant === 'shiny') {
                    shinyRows.push(row);
                } else {
                    normalRows.push(row);
                }
            }
        }
    }

    return { normalRows, shinyRows, variantTypes };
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
    row.region, row.variant, row.imageUrl, row.gender,
    row.pokeballKey1, row.pokeballKey2, row.pokeballKey3,
    row.status, row.alpha, row.isFromGo, row.isFemale,
    ...variantTypes.map(vt => row[vt]),
];

export const formatAsCsv = (data: any): string => {
    const { normalRows, shinyRows, variantTypes } = buildRowsByVariant(data);

    const headers = [
        'pokemonNumber', 'pokemonId', 'pokemonName', 'pokemonForm',
        'region', 'variant', 'image', 'gender',
        'pokeballKey (1)', 'pokeballKey (2)', 'pokeballKey (3)',
        'status', 'alpha', 'isFromGo', 'isFemale',
        ...variantTypes,
    ];

    const allRows = [...normalRows, ...shinyRows];

    const lines = [
        headers.map(escapeCsvValue).join(','),
        ...allRows.map(row => rowToArray(row, variantTypes).map(escapeCsvValue).join(',')),
    ];

    return lines.join('\n');
};

const fetchImageBuffer = async (url: string): Promise<Buffer | null> => {
    if (!url) return null;
    try {
        const response = await axios.get(url, { responseType: 'arraybuffer', timeout: 8000 });
        return Buffer.from(response.data);
    } catch {
        return null;
    }
};

const fetchInBatches = async <T, R>(items: T[], fn: (item: T) => Promise<R>, batchSize = 20): Promise<R[]> => {
    const results: R[] = [];
    for (let i = 0; i < items.length; i += batchSize) {
        results.push(...await Promise.all(items.slice(i, i + batchSize).map(fn)));
    }
    return results;
};

const buildColumns = (variantTypes: string[]) => [
    { header: 'pokemonNumber',   key: 'pokemonNumber',  width: 15 },
    { header: 'pokemonId',       key: 'pokemonId',      width: 12 },
    { header: 'pokemonName',     key: 'pokemonName',    width: 20 },
    { header: 'pokemonForm',     key: 'pokemonForm',    width: 15 },
    { header: 'region',          key: 'region',         width: 12 },
    { header: 'variant',         key: 'variant',        width: 10 },
    { header: 'image',           key: 'image',          width: IMAGE_COL_WIDTH },
    { header: 'gender',          key: 'gender',         width: 10 },
    { header: 'pokeballKey (1)', key: 'pokeballKey1',   width: 15 },
    { header: 'pokeballKey (2)', key: 'pokeballKey2',   width: 15 },
    { header: 'pokeballKey (3)', key: 'pokeballKey3',   width: 15 },
    { header: 'status',          key: 'status',         width: 12 },
    { header: 'alpha',           key: 'alpha',          width: 8  },
    { header: 'isFromGo',        key: 'isFromGo',       width: 10 },
    { header: 'isFemale',        key: 'isFemale',       width: 10 },
    ...variantTypes.map(vt => ({ header: vt, key: vt, width: 12 })),
];

const addSheet = async (
    workbook: ExcelJS.Workbook,
    sheetName: string,
    rows: ExportRow[],
    variantTypes: string[],
) => {
    const worksheet = workbook.addWorksheet(sheetName);
    worksheet.columns = buildColumns(variantTypes);

    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD3D3D3' } } as ExcelJS.FillPattern;
    headerRow.height = 20;

    const imageBuffers = await fetchInBatches(rows, row => fetchImageBuffer(row.imageUrl));

    rows.forEach((row, idx) => {
        const excelRow = worksheet.addRow({
            pokemonNumber: row.pokemonNumber,
            pokemonId:     row.pokemonId,
            pokemonName:   row.pokemonName,
            pokemonForm:   row.pokemonForm,
            region:        row.region,
            variant:       row.variant,
            image:         '',
            gender:        row.gender,
            pokeballKey1:  row.pokeballKey1,
            pokeballKey2:  row.pokeballKey2,
            pokeballKey3:  row.pokeballKey3,
            status:        row.status,
            alpha:         row.alpha,
            isFromGo:      row.isFromGo,
            isFemale:      row.isFemale,
            ...Object.fromEntries(variantTypes.map(vt => [vt, row[vt]])),
        });
        excelRow.height = IMAGE_ROW_HEIGHT;

        const imageBuffer = imageBuffers[idx];
        if (imageBuffer) {
            const imageId = workbook.addImage({ buffer: imageBuffer, extension: 'png' });
            const rowIdx = idx + 1; // header is at 0-based index 0, data starts at 1
            worksheet.addImage(imageId, {
                tl: { col: IMAGE_COL_INDEX + 0.1, row: rowIdx + 0.1 } as any,
                br: { col: IMAGE_COL_INDEX + 0.9, row: rowIdx + 0.9 } as any,
                editAs: 'oneCell',
            });
        }
    });
};

const sanitizeSheetName = (name: string, suffix: string): string => {
    const clean = name.replace(/[\\/?*[\]:]/g, '');
    return (clean.slice(0, 31 - suffix.length) + suffix) || suffix;
};

export const formatAsXlsx = async (data: any): Promise<Buffer> => {
    const { normalRows, shinyRows, variantTypes } = buildRowsByVariant(data);
    const baseName = sanitizeSheetName(data.collection.name);

    const workbook = new ExcelJS.Workbook();
    await addSheet(workbook, `${baseName} - Normal`, normalRows, variantTypes);
    await addSheet(workbook, `${baseName} - Shiny`, shinyRows, variantTypes);

    return workbook.xlsx.writeBuffer() as Promise<Buffer>;
};
