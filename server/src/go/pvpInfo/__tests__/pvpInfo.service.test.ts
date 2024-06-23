import {MongoMemoryServer} from "mongodb-memory-server";
import mongoose from "mongoose";
import {PokemonModel, PokemonSchema} from "../../../pokemon/pokemon.model";
import {PokemonPvpInfoModel, PokemonPvpInfoSchema} from "../pvpInfo.model";
import {Pokemon} from "../../../pokemon/pokemon.interface";
import {League, PokemonPvpInfo, PokemonPvpLeagueRanking} from "../pvpInfo.interface";
import {PvpInfoService} from "../pvpInfo.service";

const bulbasaur: Pokemon = {
    "id": 1,
    "number": 1,
    "name": "bulbasaur",
    "specieId": 1,
    "evolutionChainId": 1,
    "generation": 1,
    "image": {
        "normal": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png",
        "shiny": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/1.png"
    },
    "region": "original",
};

const rattataAlola: Pokemon = {
    "id": 10091,
    "number": 10091,
    "name": "rattata-alola",
    "specieId": 19,
    "evolutionChainId": 7,
    "generation": 7,
    "image": {
        "normal": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10091.png",
        "shiny": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10091.png"
    },
    "region": "alola",
}

describe('pvpInfo.service', () => {
    let mongoServer: MongoMemoryServer;

    beforeAll(async () => {
        mongoServer = await MongoMemoryServer.create();
        const mongoUri = mongoServer.getUri();

        await mongoose.connect(mongoUri, {});

        mongoose.model('Pokemon', PokemonSchema)
        mongoose.model('PokemonPvpInfo', PokemonPvpInfoSchema)

        await PokemonModel.insertMany([bulbasaur, rattataAlola]);
    });

    beforeEach(async () => {
        await PokemonPvpInfoModel.deleteMany({});
    });

    afterAll(async () => {
        await mongoose.disconnect();
    })

    describe('save', () => {
        it('should save a new pvpInfo of alola pokemon', async () => {
            const leagueRanking: PokemonPvpLeagueRanking = {
                league: League.great,
                ranking: 10,
                rating: 600,
                score: 95.6,
                perfectIVs: {
                    atk: 0,
                    def: 13,
                    hp: 12,
                }
            };

            const pvpInfoSaved = await PvpInfoService.save(rattataAlola.id, false, leagueRanking);
            expect(pvpInfoSaved).toMatchObject({
                id: rattataAlola.id,
                number: rattataAlola.number,
                name: rattataAlola.name,
                region: rattataAlola.region,
                shadow: false,
                leagues: {
                    [League.great]: leagueRanking
                }
            });
        })

        it('should save a new pvpInfo', async () => {
            const leagueRanking: PokemonPvpLeagueRanking = {
                league: League.great,
                ranking: 10,
                rating: 600,
                score: 95.6,
                perfectIVs: {
                    atk: 0,
                    def: 13,
                    hp: 12,
                }
            };

            const pvpInfoSaved = await PvpInfoService.save(bulbasaur.id, false, leagueRanking);
            expect(pvpInfoSaved).toMatchObject({
                id: bulbasaur.id,
                number: bulbasaur.number,
                name: bulbasaur.name,
                region: bulbasaur.region,
                shadow: false,
                leagues: {
                    [League.great]: leagueRanking
                }
            });
        });

        it('should update an existing pvpInfo', async () => {
            const greatRanking: PokemonPvpLeagueRanking = {
                league: League.great,
                ranking: 10,
                rating: 600,
                score: 95.6,
                perfectIVs: {
                    atk: 0,
                    def: 13,
                    hp: 12,
                }
            };

            await PvpInfoService.save(bulbasaur.id, false, greatRanking);

            const smallRanking: PokemonPvpLeagueRanking = {
                league: League.small,
                ranking: 5,
                rating: 70,
                score: 98.6,
                perfectIVs: {
                    atk: 15,
                    def: 15,
                    hp: 15,
                }
            };

            const pvpInfoSaved = await PvpInfoService.save(bulbasaur.id, false, smallRanking);
            const pvpInfoList = await PokemonPvpInfoModel.find({});

            expect(pvpInfoList).toHaveLength(1)
            expect(pvpInfoSaved).toMatchObject({
                id: bulbasaur.id,
                number: bulbasaur.number,
                name: bulbasaur.name,
                region: bulbasaur.region,
                shadow: false,
                leagues: {
                    [League.great]: greatRanking,
                    [League.small]: smallRanking
                }
            });
        });

        it('should save a shadow pokemon in a separated document', async () => {
            const greatRanking: PokemonPvpLeagueRanking = {
                league: League.great,
                ranking: 10,
                rating: 600,
                score: 95.6,
                perfectIVs: {
                    atk: 0,
                    def: 13,
                    hp: 12,
                }
            };

            await PvpInfoService.save(bulbasaur.id, false, greatRanking);
            await PvpInfoService.save(bulbasaur.id, true, greatRanking);
            const pvpInfoList = await PokemonPvpInfoModel.find({});

            expect(pvpInfoList).toHaveLength(2)
        });
    });

    describe('updateLeagueIVs', () => {
        it('should update perfectIVs of a league', async () => {
            const greatRanking: PokemonPvpLeagueRanking = {
                league: League.great,
                ranking: 10,
                rating: 600,
                score: 95.6,
                perfectIVs: {
                    atk: 0,
                    def: 13,
                    hp: 12,
                }
            };

            await PvpInfoService.save(bulbasaur.id, false, greatRanking);

            const perfectIVs = {
                atk: 15,
                def: 15,
                hp: 15,
            };

            const pvpInfoUpdated = await PvpInfoService.updateLeagueIVs(bulbasaur.id, false, League.great, perfectIVs);

            expect(pvpInfoUpdated).toMatchObject({
                id: bulbasaur.id,
                number: bulbasaur.number,
                name: bulbasaur.name,
                region: bulbasaur.region,
                shadow: false,
                leagues: {
                    [League.great]: {
                        ...greatRanking,
                        perfectIVs
                    }
                }
            });
        });

        it('should update perfectIVs of a league of a shadow pokemon', async () => {
            const greatRanking: PokemonPvpLeagueRanking = {
                league: League.great,
                ranking: 10,
                rating: 600,
                score: 95.6,
                perfectIVs: {
                    atk: 0,
                    def: 13,
                    hp: 12,
                }
            };

            await PvpInfoService.save(bulbasaur.id, true, greatRanking);
            await PvpInfoService.save(bulbasaur.id, false, greatRanking);

            const perfectIVs = {
                atk: 15,
                def: 15,
                hp: 15,
            };

            const pvpInfoUpdated = await PvpInfoService.updateLeagueIVs(bulbasaur.id, true, League.great, perfectIVs);
            const pvpInfoList = await PokemonPvpInfoModel.find({});

            expect(pvpInfoList).toHaveLength(2);
            expect(pvpInfoList[1]).toMatchObject({
                id: bulbasaur.id,
                number: bulbasaur.number,
                name: bulbasaur.name,
                region: bulbasaur.region,
                shadow: false,
                leagues: {
                    [League.great]: greatRanking
                }
            })

            expect(pvpInfoUpdated).toMatchObject({
                id: bulbasaur.id,
                number: bulbasaur.number,
                name: bulbasaur.name,
                region: bulbasaur.region,
                shadow: true,
                leagues: {
                    [League.great]: {
                        ...greatRanking,
                        perfectIVs
                    }
                }
            });
        });

        it('should throw an error if pokemon not found', async () => {
            const perfectIVs = {
                atk: 15,
                def: 15,
                hp: 15,
            };

            await expect(PvpInfoService.updateLeagueIVs(999, false, League.great, perfectIVs)).rejects.toThrow('Pokemon 999 not found');
        });
    });
})
