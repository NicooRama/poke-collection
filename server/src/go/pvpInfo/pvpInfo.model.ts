import {Document, model, Schema} from 'mongoose';
import {League} from "./pvpInfo.interface";

export const PokemonPvpRanking = new Schema({
    league: League,
    ranking: Number,
    rating: Number,
    perfectIVs: {
        atk: Number,
        def: Number,
        hp: Number,
    }
});
export const PokemonPvpInfoSchema = new Schema({
    id: Number,
    number: Number,
    name: String,
    region: String,
    shadow: Boolean,
    leagues: Object.values(League).reduce((acc, league) => {
        acc[league] = PokemonPvpRanking;
        return acc;
    }, {}),
}, {timestamps: true});

export const PokemonPvpInfoModel  = model<any & Document>('PokemonPvpInfo', PokemonPvpInfoSchema, 'pokemonPvpInfos');
