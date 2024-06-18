import {Document, model, Schema} from 'mongoose';

export const PokemonPvpInfoSchema = new Schema({
    id: Number,
    number: Number,
    name: String,
    region: String,
    shadow: Boolean,
    ranking: Number,
    rating: Number,
}, {strict: false});

export const PokemonPvpInfoModel  = model<any & Document>('PokemonPvpInfo', PokemonPvpInfoSchema, 'pokemonPvpInfos');


export interface PokemonPvpInfo {

}
