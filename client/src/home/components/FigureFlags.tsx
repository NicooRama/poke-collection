import {fontAwesomeToIcon, Icon, ThemeColorIndex} from "@consus/react-ui";
import {faBox, faBug, faStar} from "@fortawesome/free-solid-svg-icons";
import {faVimeoV} from "@fortawesome/free-brands-svg-icons";
import {PokemonFigure} from "../../groups/group.interface";

interface Props {
    pokemon: PokemonFigure;
    size?: number;
    color?: ThemeColorIndex;
}

export const FigureFlags = ({pokemon, size = 12, color = 'gray.black'}: Props) => {
    return (<>
        {pokemon.isOriginal && <Icon icon={fontAwesomeToIcon(faStar)} width={size} height={size} color={color}/>}
        {pokemon.isVintage && <Icon icon={fontAwesomeToIcon(faVimeoV)} width={size} height={size} color={color}/>}
        {pokemon.withBox && <Icon icon={fontAwesomeToIcon(faBox)} width={size} height={size} color={color}/>}
        {pokemon.isBootLeg && <Icon icon={fontAwesomeToIcon(faBug)} width={size} height={size} color={color}/>}
    </>)
};

export const hasFlags = (pokemon: PokemonFigure) =>
    pokemon.isOriginal || pokemon.isVintage || pokemon.withBox || pokemon.isBootLeg;
