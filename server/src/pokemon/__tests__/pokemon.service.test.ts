
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose, {Types} from "mongoose";
import {PokemonModel, PokemonSchema} from "../pokemon.model";
// @ts-ignore
import pokes from "./pokes.json";
// @ts-ignore
import pokesCollected from "./pokesCollected.json";
import {CollectionModel, CollectionSchema} from "../../collection/collection.model";
import {
    PokemonFromCollectionModel,
    PokemonFromCollectionSchema
} from "../../collection/pokemon/pokemonFromCollection.model";
import {PokemonService} from "../pokemon.service";
import {Status} from "../../group/group.interface";
describe('pokemon.service.test', () => {
    let mongoServer: MongoMemoryServer;
    const userId = "62a0c623bbf5e50016db77ab";
    const collectionId = "6610d82dfeb8ccffa1b93cc0"
    // let collection;

    beforeAll(async () => {
        mongoServer = await MongoMemoryServer.create();
        const mongoUri = mongoServer.getUri();

        await mongoose.connect(mongoUri, {});

        mongoose.model('Pokemon', PokemonSchema)
        mongoose.model('Collection', CollectionSchema);
        mongoose.model('PokemonFromCollection', PokemonFromCollectionSchema);

        await PokemonModel.insertMany(pokes);
        await PokemonFromCollectionModel.insertMany(pokesCollected);
        // collection = await new CollectionModel({
        //     "name": "Pokemon GO Completa",
        //     "userId": "62a0c623bbf5e50016db77ab",
        //     "description": "",
        //     "generation": 9,
        //     "variants": [
        //         {
        //             "type": "home",
        //             "name": "Pokemon Home",
        //             "description": "Pokemon Home",
        //         },
        //         {
        //             "type": "shadow",
        //             "name": "Oscuro",
        //             "description": "Oscuro",
        //         },
        //         {
        //             "type": "purified",
        //             "name": "Purificado",
        //             "description": "Purificado",
        //         },
        //         {
        //             "type": "raid",
        //             "name": "Raid",
        //             "description": "Raid",
        //         }
        //     ],
        //     "__v": 0
        // }).save();
    });

    afterAll(async () => {
        await mongoose.disconnect();
        await mongoServer.stop();
    });

    const getCollectedInChain = (pokesCollected: any, chainIndex: number, index: number) => {
        return pokesCollected[chainIndex].pokemons[index].collected[0];
    }

    const getPokeCollectedInChain = (pokesCollected: any, chainIndex: number, index: number) => {
        return pokesCollected[chainIndex].pokemons[index];
    }
    const getPokeCollectedStatusInChain = (pokesCollected: any, chainIndex: number, index: number) => {
        return pokesCollected[chainIndex].pokemons[index].status;
    }

    const getPokemonsFromChain = (pokesCollected: any, chainIndex: number) => {
        return pokesCollected[chainIndex].pokemons;
    }

    const getCollectedStatus = (pokesCollected: any, chainIndex: number, index: number) => {
        return getCollectedInChain(pokesCollected,chainIndex, index).status;
    }

    describe('groupByEvolutionChain', () => {
        it('get first page without filters successfully', async () => {
            const pokesCollected = await PokemonService.groupByEvolutionChain(
                userId,
                collectionId,
                9,
                {
                    query: {variant: 'normal'},
                    sort: {},
                    skip: 0,
                    limit: 30
                }
            );
            expect(pokesCollected).toHaveLength(30);
        });

        it('should return shiny collected successfully', async () => {
            const pokesCollected = await PokemonService.groupByEvolutionChain(
                userId,
                collectionId,
                9,
                {
                    query: {variant: 'shiny'},
                    sort: {},
                    skip: 0,
                    limit: 7
                }
            );
            expect(getPokeCollectedStatusInChain(pokesCollected, 0, 0)).toBe(Status.pending);
            expect(getPokeCollectedStatusInChain(pokesCollected, 0, 1)).toBe(Status.pending);
            expect(getPokeCollectedStatusInChain(pokesCollected, 0, 2)).toBe(Status.pending);
            expect(getPokeCollectedStatusInChain(pokesCollected, 1, 0)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 1, 1)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 1, 2)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 2, 0)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 2, 1)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 2, 2)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 3, 0)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 3, 1)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 3, 2)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 4, 0)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 4, 1)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 4, 2)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 5, 0)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 5, 1)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 5, 2)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 6, 0)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 6, 1)).toBe(Status.pending);
            expect(getPokeCollectedStatusInChain(pokesCollected, 6, 2)).toBe(Status.owned);
            expect(getPokeCollectedStatusInChain(pokesCollected, 6, 3)).toBe(Status.pending);
            expect(pokesCollected).toHaveLength(7);
        });

        it('should return shiny with someone with status owned successfully', async () => {
            const pokesCollected = await PokemonService.groupByEvolutionChain(
                userId,
                collectionId,
                9,
                {
                    query: {variant: 'shiny', status: 'owned'},
                    sort: {},
                    skip: 0,
                    limit: 7
                }
            );
            expect(getPokemonsFromChain(pokesCollected, 0).some(p => p.status === Status.owned)).toBe(true)
            expect(getPokemonsFromChain(pokesCollected, 1).some(p => p.status === Status.owned)).toBe(true)
            expect(getPokemonsFromChain(pokesCollected, 2).some(p => p.status === Status.owned)).toBe(true)
            expect(getPokemonsFromChain(pokesCollected, 3).some(p => p.status === Status.owned)).toBe(true)
            expect(getPokemonsFromChain(pokesCollected, 4).some(p => p.status === Status.owned)).toBe(true)
            expect(getPokemonsFromChain(pokesCollected, 5).some(p => p.status === Status.owned)).toBe(true)
            expect(getPokemonsFromChain(pokesCollected, 6).some(p => p.status === Status.owned)).toBe(true)
            expect(pokesCollected).toHaveLength(7);
        })
    });


})
