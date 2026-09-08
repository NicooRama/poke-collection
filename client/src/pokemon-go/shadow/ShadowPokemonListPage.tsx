import {GoPokemonListPage} from '../shared/GoPokemonListPage';
import {ShadowPokemon} from './shadowPokemon.interface';
import {useRemoveShadowPokemon, useShadowPokemons} from './shadowPokemon.hooks';

/** Ver `GoPokemonListPage`: la pantalla es la misma que la de dynamax. */
export const ShadowPokemonListPage = () => {
    const [shadowPokemons, loading] = useShadowPokemons();
    const [removeShadowPokemon] = useRemoveShadowPokemon();

    return (
        <GoPokemonListPage<ShadowPokemon>
            title={'Pokémon Sombra'}
            unit={['sombra', 'sombra']}
            items={shadowPokemons as ShadowPokemon[]}
            loading={loading as boolean}
            addUrl={'/go/shadow/nuevo'}
            addLabel={'Agregar sombra'}
            emptyDescription={'Los que tiene el Team GO Rocket.'}
            onRemove={removeShadowPokemon}/>
    );
};
