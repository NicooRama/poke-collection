import {StrUtils} from '@consus/js-utils';
import {GoPokemonListPage} from '../shared/GoPokemonListPage';
import {DynamaxPokemon} from './dynamaxPokemon.interface';
import {useDynamaxPokemons, useRemoveDynamaxPokemon} from './dynamaxPokemon.hooks';

/** Ver `GoPokemonListPage`: la pantalla es la misma que la de sombra. */
export const DynamaxPokemonListPage = () => {
    const [dynamaxPokemons, loading] = useDynamaxPokemons();
    const [removeDynamaxPokemon] = useRemoveDynamaxPokemon();

    return (
        <GoPokemonListPage<DynamaxPokemon>
            title={'Pokémon Dynamax'}
            unit={['dynamax', 'dynamax']}
            items={dynamaxPokemons as DynamaxPokemon[]}
            loading={loading as boolean}
            addUrl={'/go/dynamax/nuevo'}
            addLabel={'Agregar dynamax'}
            emptyDescription={'Los que se pueden enfrentar en incursiones Dynamax.'}
            onRemove={removeDynamaxPokemon}
            badgeOf={(item) => StrUtils.firstCapitalize(item.type)}/>
    );
};
