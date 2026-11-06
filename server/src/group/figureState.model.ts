import {Document, model, Schema} from 'mongoose';
import {ProviderSchema} from "./group.model";

/**
 * El estado de una figura para un usuario. El catálogo (los grupos y sus
 * figuras) es uno solo, el de la plantilla; acá va únicamente lo que cada
 * usuario marca: estado, flags, dónde comprarla y el estado de sus variantes.
 *
 * La figura se identifica por su `name`, que es único en el catálogo (y es la
 * clave que ya usaba `PATCH /groups/:id/:pokemonName`).
 */
export interface FigureState {
    userId: string;
    pokemonName: string;
    status?: string;
    isOriginal?: boolean;
    isBootLeg?: boolean;
    isVintage?: boolean;
    withBox?: boolean;
    providers?: any[];
    variants?: { variantId: string, status: string }[];
}

const FigureStateSchema: Schema = new Schema({
    userId: {type: String, required: true},
    pokemonName: {type: String, required: true},
    status: String,
    isOriginal: Boolean,
    isBootLeg: Boolean,
    isVintage: Boolean,
    withBox: Boolean,
    providers: [ProviderSchema],
    variants: [{_id: false, variantId: String, status: String}],
});

FigureStateSchema.index({userId: 1, pokemonName: 1}, {unique: true});

export const FigureStateModel = model<FigureState & Document>('FigureState', FigureStateSchema, 'figureStates');
