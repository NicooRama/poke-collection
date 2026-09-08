import {Overline} from '@consus/react-ui';
import {Provider} from '../../providers/provider.interface';
import {PokemonProvidersDetails} from './PokemonProvidersDetails';
import {PokemonVariantsDetails} from './PokemonVariantsDetails';
import {ProvidersButton} from './ProvidersButton';
import {PokemonFigure, Status, Variant} from '../../groups/group.interface';
import styles from './PokemonDetails.module.css';

interface Props {
    pokemon: PokemonFigure;
    providers: Provider[];
    onVariantStatusChange?: (variant: Variant, status: Status) => void;
}

/**
 * El detalle de una figura: variantes, dónde se consiguió y dónde buscarla.
 *
 * Ya NO muestra el estado: lo edita la cabecera del modal, y tenerlo también acá
 * como texto significaba dos lugares donde leer lo mismo y uno solo donde
 * cambiarlo.
 */
export const PokemonDetails = ({pokemon, providers, onVariantStatusChange}: Props) => (
    <div className={styles.container}>
        {pokemon.variants?.length > 0 && (
            <PokemonVariantsDetails variants={pokemon.variants} onStatusChange={onVariantStatusChange}/>
        )}

        {pokemon.providers.length > 0 && (
            <div className={styles.section}>
                <PokemonProvidersDetails providers={pokemon.providers}/>
            </div>
        )}

        <div className={styles.section}>
            <Overline tag={'h3'}>Buscar en</Overline>
            <ProvidersButton providers={providers} pokemon={pokemon}/>
        </div>
    </div>
);
