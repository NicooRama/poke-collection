import { CollectionModel } from './collection.model';
import { PokemonFromCollectionModel } from './pokemon/pokemonFromCollection.model';
import { PokemonPokeballsModel } from '../pokemon-pokeballs/pokemonPokeballs.model';
import { PokemonService } from '../pokemon/pokemon.service';
import { DynamaxPokemonModel } from '../go/dynamax/dynamaxPokemon.model';
import { ShadowPokemonModel } from '../go/shadow/shadowPokemon.model';

const getCollectionPokemon = async (collection: any) => {
    let pokemons = await PokemonService.all(collection.generation || 9);

    if (collection.type === 'dynamax') {
        const dynamaxDocs = await DynamaxPokemonModel.find({}).lean();
        const ids = new Set(dynamaxDocs.map((d: any) => String(d.id)));
        pokemons = pokemons.filter(p => ids.has(String(p.id)));
    } else if (collection.type === 'shadow') {
        const shadowDocs = await ShadowPokemonModel.find({}).lean();
        const ids = new Set(shadowDocs.map((s: any) => String(s.id)));
        pokemons = pokemons.filter(p => ids.has(String(p.id)));
    } else if (collection.pokedexId) {
        const { PokedexService } = await import('../pokedex/pokedex.service');
        const pokedex = await PokedexService.getPokedexById(collection.pokedexId);
        const names = new Set(pokedex.entries.map((e: any) => e.name.toLowerCase()));
        pokemons = pokemons.filter(p => names.has(p.name.toLowerCase()));
    }

    return pokemons.sort((a, b) => a.number - b.number);
};

export const buildCollectionExport = async (collectionId: string, userId: string) => {
    const collection = await CollectionModel.findOne({ _id: collectionId, userId }).lean();
    if (!collection) return null;

    const [pokemons, pokesCollected] = await Promise.all([
        getCollectionPokemon(collection),
        PokemonFromCollectionModel.find({ collectionId, userId }).lean(),
    ]);

    const collectedByPokemonId = new Map<number, any[]>();
    for (const entry of pokesCollected) {
        const id = Number(entry.id);
        if (!collectedByPokemonId.has(id)) collectedByPokemonId.set(id, []);
        collectedByPokemonId.get(id)!.push(entry);
    }

    const pokemonIds = pokemons.map(p => p.id);
    const pokemonPokeballsDocs = await PokemonPokeballsModel.find({
        pokemonId: { $in: pokemonIds },
    }).lean();

    const pokeballsLookup = new Map(
        pokemonPokeballsDocs.map(pb => [
            `${pb.pokemonId}-${pb.variant}-${pb.gender || null}-${pb.formName || null}`,
            pb.pokeballKeys,
        ])
    );

    const pokemonEntries = pokemons.map(pokemon => {
        const entries = collectedByPokemonId.get(pokemon.id) || [];
        const collectionEntries = entries.map(entry => ({
            collectionEntry: entry,
            pokeballKeys: pokeballsLookup.get(
                `${entry.id}-${entry.variant}-${(entry as any).gender || null}-${(entry as any).form || null}`
            ) || [],
        }));

        return {
            pokemon,
            collectionEntries,
        };
    });

    return {
        collection,
        pokemon: pokemonEntries,
        exportedAt: new Date().toISOString(),
    };
};
