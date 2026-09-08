import {GoPokemonBulkFormPage} from '../shared/GoPokemonBulkFormPage';
import {Pokemon} from '../../collections/collection.interface';
import {DynamaxPokemon} from './dynamaxPokemon.interface';
import {DynamaxPokemonService} from './dynamaxPokemon.service';

/** Ver `GoPokemonBulkFormPage`: la pantalla es la misma que la de sombra. */
export const DynamaxPokemonFormPage = () => (
    <GoPokemonBulkFormPage<DynamaxPokemon>
        title={'Agregar dynamax'}
        subtitle={'Buscá los pokémon y guardalos todos juntos'}
        backTo={'/go/dynamax'}
        toEntity={(pokemon: Pokemon) => ({
            id: pokemon.id,
            number: pokemon.number,
            name: pokemon.name,
            region: pokemon.region,
            /* El nombre del catálogo trae el sufijo `-gmax` cuando es gigantamax. */
            type: pokemon.name.includes('gmax') ? 'gigantamax' : 'dynamax',
        })}
        onSave={(entity) => DynamaxPokemonService.create(entity)}
        successMessage={'Pokémon Dynamax guardados correctamente'}
        errorMessage={'Ocurrió un error al guardar los Pokémon Dynamax'}/>
);
