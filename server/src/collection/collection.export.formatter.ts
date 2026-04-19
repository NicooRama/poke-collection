import ExcelJS from 'exceljs';
import axios from 'axios';
import {PokemonPokeballs} from "../pokemon-pokeballs/pokemonPokeballs.interface";
import {Pokeball} from "../pokeball/pokeball.interface";

const IMAGE_COL_INDEX = 4;
const IMAGE_COL_WIDTH = 9;
const IMAGE_ROW_HEIGHT = 60;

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
    { header: 'NUMBER',          key: 'pokemonNumber',  width: 12 },
    { header: 'ID',              key: 'pokemonId',      width: 12 },
    { header: 'NAME',            key: 'pokemonName',    width: 20 },
    { header: 'FORM',            key: 'pokemonForm',    width: 15 },
    { header: 'IMAGE',           key: 'image',          width: IMAGE_COL_WIDTH },
    { header: 'GENDER',          key: 'gender',         width: 10 },
    { header: 'POKEBALL KEY (1)', key: 'pokeballKey1',  width: 15 },
    { header: 'POKEBALL KEY (2)', key: 'pokeballKey2',  width: 15 },
    { header: 'POKEBALL KEY (3)', key: 'pokeballKey3',  width: 15 },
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

const addSheet = async (
    workbook: ExcelJS.Workbook,
    sheetName: string,
    rows: ExportRow[],
    variantTypes: string[],
    pokeballs: Pokeball[],
) => {
    const worksheet = workbook.addWorksheet(sheetName);
    worksheet.columns = buildColumns(variantTypes);

    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD3D3D3' } } as ExcelJS.FillPattern;
    headerRow.height = 20;
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };

    const pokemonImageBuffers = await fetchInBatches(rows, row => fetchImageBuffer(row.imageUrl));
    const pokeballImages = {};

    for(let pokeball of pokeballs) {
        pokeballImages[pokeball.key] = await fetchImageBuffer(pokeball.image);
    }

    rows.forEach((row, idx) => {
        const excelRow = worksheet.addRow({
            pokemonNumber: row.pokemonNumber,
            pokemonId:     row.pokemonId,
            pokemonName:   row.pokemonName,
            pokemonForm:   row.pokemonForm,
            image:         '',
            gender:        row.gender,
            pokeballKey1:  row.pokeballKey1,
            pokeballKey2:  row.pokeballKey2,
            pokeballKey3:  row.pokeballKey3,
            status:        row.status,
            alpha:         row.alpha,
            isFromGo:      row.isFromGo,
            ...Object.fromEntries(variantTypes.map(vt => [vt, row[vt]])),
        });
        excelRow.height = IMAGE_ROW_HEIGHT;
        excelRow.alignment = { vertical: 'middle', horizontal: 'center' };

        applyStatusStyle(excelRow.getCell('status'), row.status);

        applyBoolStyle(excelRow.getCell('alpha'), row.alpha);
        applyBoolStyle(excelRow.getCell('isFromGo'), row.isFromGo);

        for (const vt of variantTypes) {
            applyStatusStyle(excelRow.getCell(vt), row[vt]);
        }

        const imageBuffer = pokemonImageBuffers[idx];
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
