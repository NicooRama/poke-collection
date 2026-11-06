import {Types} from "mongoose";
import {GroupModel} from "./group.model";

/** Los campos de una figura que son del usuario. El resto (nombre, imagen, generación…) es del catálogo. */
export const FIGURE_STATE_FIELDS = ['status', 'isOriginal', 'isBootLeg', 'isVintage', 'withBox', 'providers', 'variants'] as const;

/** Una figura que el usuario nunca tocó. */
const DEFAULT_STATE = {
    status: 'pending',
    isOriginal: false,
    isBootLeg: false,
    isVintage: false,
    withBox: false,
    providers: [],
    variants: [],
};

/** El catálogo son los grupos de la plantilla: los que no tienen dueño. */
export const catalogMatch = {userId: {$exists: false}};

/**
 * Etapas que le pegan a cada figura del catálogo el estado del usuario (o el
 * default si no lo marcó, o si no hay usuario). La respuesta tiene la misma
 * forma que cuando cada usuario tenía su copia de los grupos.
 */
export const withUserStates = (userId?: string): any[] => [
    userId
        ? {
            $lookup: {
                from: 'figureStates',
                let: {names: '$pokemons.name'},
                pipeline: [
                    {$match: {$expr: {$and: [{$eq: ['$userId', userId]}, {$in: ['$pokemonName', '$$names']}]}}},
                    {$project: {_id: 0, userId: 0, __v: 0}},
                ],
                as: '_states',
            },
        }
        : {$addFields: {_states: []}},
    {
        $addFields: {
            pokemons: {
                $map: {
                    input: '$pokemons',
                    as: 'figure',
                    in: {
                        $mergeObjects: [
                            '$$figure',
                            {$literal: DEFAULT_STATE},
                            {$arrayElemAt: [{$filter: {input: '$_states', as: 'state', cond: {$eq: ['$$state.pokemonName', '$$figure.name']}}}, 0]},
                        ],
                    },
                },
            },
        },
    },
    {$project: {_states: 0, 'pokemons.pokemonName': 0}},
];

const BOOLEAN_FILTERS = ['pokemons.isOriginal', 'pokemons.isVintage', 'pokemons.withBox', 'pokemons.isBootLeg'];

/**
 * `parseQueryParams` deja los booleanos como string (`'true'`). Con `find`
 * los casteaba mongoose según el schema; en un aggregate no, así que se hace acá.
 */
export const normalizeFilters = (query: any = {}) => {
    const normalized = {...query};
    BOOLEAN_FILTERS.forEach((key) => {
        if (normalized[key] === 'true') normalized[key] = true;
        if (normalized[key] === 'false') normalized[key] = {$ne: true};
    });
    return normalized;
};

export const findCatalogGroup = async (id: string, userId?: string, projection?: any) => {
    if (!Types.ObjectId.isValid(id)) return null;
    const pipeline: any[] = [
        {$match: {...catalogMatch, _id: new Types.ObjectId(id)}},
        ...withUserStates(userId),
    ];
    if (projection && Object.keys(projection).length) pipeline.push({$project: projection});
    const [group] = await GroupModel.aggregate(pipeline);
    return group || null;
};
