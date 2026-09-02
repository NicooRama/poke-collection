import {Button} from "@consus/react-ui";
import {Link} from "react-router-dom";
import {PokemonFigure} from "../../groups/group.interface";
import {Provider} from "../../providers/provider.interface";
import styles from "./ProvidersButton.module.css";

interface Props {
    providers: Provider[],
    pokemon: PokemonFigure,
}

export const ProvidersButton = ({providers, pokemon}: Props) => {
    return (<div className={styles.container}>
        {
            providers.map((provider) => (
                <Link key={provider._id ?? provider.name}
                      to={provider.searchPage?.replace('$name$', pokemon.name) as string}
                      target={'_blank'}>
                    <Button variant={'outline'} onClick={() => {
                    }}>{provider.name}</Button>
                </Link>
            ))
        }
    </div>)
};
