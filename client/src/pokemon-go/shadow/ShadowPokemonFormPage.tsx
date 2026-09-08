import {GoPokemonBulkFormPage} from '../shared/GoPokemonBulkFormPage';
import {Pokemon} from '../../collections/collection.interface';
import {ShadowPokemon} from './shadowPokemon.interface';
import {ShadowPokemonService} from './shadowPokemon.service';

/** Ver `GoPokemonBulkFormPage`: la pantalla es la misma que la de dynamax. */
export const ShadowPokemonFormPage = () => (
    <GoPokemonBulkFormPage<ShadowPokemon>
        title={'Agregar pokémon sombra'}
        subtitle={'Buscá los pokémon y guardalos todos juntos'}
        backTo={'/go/shadow'}
        toEntity={(pokemon: Pokemon) => ({
            id: pokemon.id,
            number: pokemon.number,
            name: pokemon.name,
            region: pokemon.region,
        })}
        onSave={(entity) => ShadowPokemonService.create(entity)}
        successMessage={'Pokémon Sombra guardados correctamente'}
        errorMessage={'Ocurrió un error al guardar los Pokémon Sombra'}/>
);
