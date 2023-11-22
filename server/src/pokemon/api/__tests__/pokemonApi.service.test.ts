import {getPokemon, getPokemonFamilyInfo, getSpecie} from "../pokemonApi.service";

describe('pokemonApi.service', () => {
    describe('getPokemon', () => {
        it('should return a pokemon', async () => {
            //meowth: 52
            const pokemon = await getPokemon(52);
            console.log(pokemon);
        });
    });

    describe('getSpecie', () => {
        it('should return a specie', async () => {
            //meowth: 52
            const pokemon = await getSpecie(52);
            console.log(pokemon);
        });
    });

    describe('getPokemonTotalInfo', () => {
        it('should return oddish chain evolution successfully', () => {

        });

        it('should return eevee chain evolution successfully', () => {

        });

        it('should return pikachu chain evolution successfully', async () => {
            const pokemons = await getPokemonFamilyInfo(25);
            expect(pokemons).toEqual(
                [
                    {
                        id: 172,
                        number: 172,
                        name: 'pichu',
                        specieId: 172,
                        evolutionChainId: 10,
                        generation: 2,
                        image: {
                            normal: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/172.png',
                            shiny: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/172.png'
                        },
                        region: 'original'
                    },
                    {
                        id: 25,
                        number: 25,
                        name: 'pikachu',
                        specieId: 25,
                        evolutionChainId: 10,
                        generation: 1,
                        image: {
                            normal: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
                            shiny: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/25.png'
                        },
                        region: 'original'
                    },
                    {
                        id: 26,
                        number: 26,
                        name: 'raichu',
                        specieId: 26,
                        evolutionChainId: 10,
                        generation: 1,
                        image: {
                            normal: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/26.png',
                            shiny: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/26.png'
                        },
                        region: 'original'
                    },
                    {
                        id: 10100,
                        number: 10100,
                        name: 'raichu-alola',
                        specieId: 26,
                        evolutionChainId: 10,
                        generation: 7,
                        image: {
                            normal: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10100.png',
                            shiny: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10100.png'
                        },
                        region: 'alola'
                    }
                ]
            )
        });
        it('should return meowth chain evolution successfully', async () => {
            const pokemons = await getPokemonFamilyInfo(52);
            expect(pokemons).toEqual(
                [
                    {
                        id: 52,
                        number: 52,
                        name: 'meowth',
                        specieId: 52,
                        evolutionChainId: 22,
                        generation: 1,
                        image: {
                            normal: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/52.png',
                            shiny: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/52.png'
                        },
                        region: 'original'
                    },
                    {
                        id: 10107,
                        number: 10107,
                        name: 'meowth-alola',
                        specieId: 52,
                        evolutionChainId: 22,
                        generation: 7,
                        image: {
                            normal: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10107.png',
                            shiny: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10107.png'
                        },
                        region: 'alola'
                    },
                    {
                        id: 10161,
                        number: 10161,
                        name: 'meowth-galar',
                        specieId: 52,
                        evolutionChainId: 22,
                        generation: 8,
                        image: {
                            normal: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10161.png',
                            shiny: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10161.png'
                        },
                        region: 'galar'
                    },
                    {
                        id: 53,
                        number: 53,
                        name: 'persian',
                        specieId: 53,
                        evolutionChainId: 22,
                        generation: 1,
                        image: {
                            normal: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/53.png',
                            shiny: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/53.png'
                        },
                        region: 'original'
                    },
                    {
                        id: 10108,
                        number: 10108,
                        name: 'persian-alola',
                        specieId: 53,
                        evolutionChainId: 22,
                        generation: 7,
                        image: {
                            normal: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/10108.png',
                            shiny: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/10108.png'
                        },
                        region: 'alola'
                    },
                    {
                        id: 863,
                        number: 863,
                        name: 'perrserker',
                        specieId: 863,
                        evolutionChainId: 22,
                        generation: 8,
                        image: {
                            normal: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/863.png',
                            shiny: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/863.png'
                        },
                        region: 'original'
                    }
                ]
            )
        });
    })
});
