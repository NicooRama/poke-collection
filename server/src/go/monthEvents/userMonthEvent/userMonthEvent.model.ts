import mongoose from 'mongoose';
import {UserMonthEvent} from './userMonthEvent.interface';

const userMonthEventSchema = new mongoose.Schema<UserMonthEvent>({
    userId: String,
    monthEventId: String,
    pokemons: [{
        name: String,
        form: String,
        desiredQuantity: Number,
        quantity: Number,
        status: String
    }]
});

export const UserMonthEventModel = mongoose.model<UserMonthEvent>('UserMonthEvent', userMonthEventSchema); 