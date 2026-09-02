import {StatusText} from "./StatusText";
import {PokemonProvidersDetails} from "./PokemonProvidersDetails";
import {Text} from '@consus/react-ui';
import {displayPokemon, getStatus} from "../pokemon.utils";
import {ProvidersButton} from "./ProvidersButton";
import {Group} from "../../groups/group.interface";
import {Provider} from "../../providers/provider.interface";
import styles from "./GroupDetails.module.css";

interface Props {
    group: Group;
    providers: Provider[];
}

export const GroupDetails = ({group, providers}: Props) => {
    return (<div className={styles.container}>
        <div className={styles.row}>
            <Text size={'sm'}>Estado</Text>
            <StatusText status={getStatus(group)}/>
        </div>
        {
            group.providers.length > 0 && <div className={styles.row}>
                <PokemonProvidersDetails providers={group.providers} group={group}/>
            </div>
        }
        {
            group.pokemons.map((pokemon: any) => (
                <div className={styles.row} key={pokemon.name}>
                    <Text size={'sm'}>Buscar a {displayPokemon(pokemon)} en:</Text>
                    <ProvidersButton providers={providers} pokemon={pokemon}/>
                </div>
            ))
        }
    </div>)
};
