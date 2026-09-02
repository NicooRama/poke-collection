import {ConsusIntent, fontAwesomeToIcon, Icon} from "@consus/react-ui";
import {faBox, faBug, faStar} from "@fortawesome/free-solid-svg-icons";
import {faVimeoV} from "@fortawesome/free-brands-svg-icons";
import {PokemonFigure} from "../../groups/group.interface";

interface Props {
    pokemon: PokemonFigure;
    size?: number;
    intent?: ConsusIntent;
}

export const FigureFlags = ({pokemon, size = 12, intent = 'neutral'}: Props) => {
    return (<>
        {pokemon.isOriginal && <Icon icon={fontAwesomeToIcon(faStar)} width={size} height={size} intent={intent}/>}
        {pokemon.isVintage && <Icon icon={fontAwesomeToIcon(faVimeoV)} width={size} height={size} intent={intent}/>}
        {pokemon.withBox && <Icon icon={fontAwesomeToIcon(faBox)} width={size} height={size} intent={intent}/>}
        {pokemon.isBootLeg && <Icon icon={fontAwesomeToIcon(faBug)} width={size} height={size} intent={intent}/>}
    </>)
};

export const hasFlags = (pokemon: PokemonFigure) =>
    pokemon.isOriginal || pokemon.isVintage || pokemon.withBox || pokemon.isBootLeg;
