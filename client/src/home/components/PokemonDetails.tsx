import {Text} from "@consus/react-ui";
import {Provider} from "../../providers/provider.interface";
import {StatusText} from "./StatusText";
import {PokemonProvidersDetails} from "./PokemonProvidersDetails";
import {PokemonVariantsDetails} from "./PokemonVariantsDetails";
import {ProvidersButton} from "./ProvidersButton";
import {PokemonFigure, Status, Variant} from "../../groups/group.interface";
import styles from "./PokemonDetails.module.css";

interface Props {
    pokemon: PokemonFigure;
    providers: Provider[];
    onVariantStatusChange?: (variant: Variant, status: Status) => void;
}

export const PokemonDetails = ({pokemon, providers, onVariantStatusChange}: Props) => {
    return (<div className={styles.container}>
        <div className={styles.section}>
            <Text className={styles.sectionLabel} size={'xxs'} color={'fade'}>Estado</Text>
            <StatusText status={pokemon.status}/>
        </div>
        {
            pokemon.variants && pokemon.variants.length > 0 &&
            <PokemonVariantsDetails variants={pokemon.variants} onStatusChange={onVariantStatusChange}/>
        }
        {
            pokemon.providers.length > 0 &&
            <div className={styles.section}>
                <PokemonProvidersDetails providers={pokemon.providers}/>
            </div>
        }
        <div className={styles.section}>
            <Text className={styles.sectionLabel} size={'xxs'} color={'fade'}>Buscar en</Text>
            <ProvidersButton providers={providers} pokemon={pokemon}/>
        </div>
    </div>)
};
