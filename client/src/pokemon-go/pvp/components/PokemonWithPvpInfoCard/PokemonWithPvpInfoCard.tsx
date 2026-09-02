import {Fragment, ComponentPropsWithoutRef} from 'react';
import {formatName, getPokemonImage} from "../../../../pokes/pokemon.utils";
import {PokemonImage} from "../../../../pokes/components/PokemonImage/PokemonImage";
import {PokemonPvpInfo, PokemonWithPvpInfo} from "../../pvpInfo.interface";
import {PokemonId} from "../../../../pokes/components/PokemonCard/PokemonIdText";
import {PokemonCardContainer} from "../../../../pokes/components/PokemonCard/PokemonCardContainer";
import {Card, Text, VerticalDivider} from "@consus/react-ui";
import {isLastElement} from '@consus/js-utils';
import {PokemonPvpInfoSection} from "../PokemonPvpInfoSection/PokemonPvpInfoSection";
import {cx} from "../../../../shared/styles/cx";
import styles from "./PokemonWithPvpInfoCard.module.css";

export interface PokemonWithPvpInfoCardProps {
    pokemon: PokemonWithPvpInfo;
    "data-testid"?: string;
}

export interface PokemonLeagueContainerProps extends ComponentPropsWithoutRef<'div'> {
    clickable?: boolean;
    shadow?: boolean;
}

/**
 * Las dos variantes (`clickable`, `shadow`) van como `data-*` en vez de bloques
 * `css` interpolados: es el mismo condicional, resuelto por el selector.
 */
export const PokemonLeagueContainer = ({clickable, shadow, className, ...props}: PokemonLeagueContainerProps) => (
    <Card {...props}
          data-clickable={clickable || undefined}
          data-shadow={shadow || undefined}
          className={cx(styles.leagueContainer, className)}/>
);

const sortShadows = (pvpInfos: PokemonPvpInfo[]) => pvpInfos.sort((a, b) => {
    if (a.shadow === b.shadow) {
        return 0; // No cambia el orden si ambos son iguales
    }
    return a.shadow ? 1 : -1; // Mueve los que tienen shadow en true al final
});

export const PokemonWithPvpInfoCard = ({pokemon, ...props}: PokemonWithPvpInfoCardProps) => {
    return (<PokemonCardContainer data-testid={"pokemon-with-pvp-info-card"}
                                  position={pokemon.position}
                                  withMarginsFix={true}
                                  {...props} className={cx(styles.card, (props as {className?: string}).className)}>
        <div className={styles.pokemonHeader}>
            <PokemonImage src={getPokemonImage(pokemon, 'normal')}
                          alt={pokemon.name}/>
            <PokemonId>{pokemon.specieId || pokemon.id}</PokemonId>
            <Text className={styles.pokemonName} size={'sm'}>{formatName(pokemon.name)}</Text>
        </div>
        <div className={styles.pvpInfoSections}>
            {
                sortShadows(pokemon.pvpInfo).map((pvpInfo, index) => (
                    <Fragment key={`${pokemon.name}-pvpInfo-${index}`}>
                        <PokemonPvpInfoSection pvpInfo={pvpInfo}/>
                        {!isLastElement(pokemon.pvpInfo, index) && <VerticalDivider/>}
                    </Fragment>
                ))
            }
        </div>
    </PokemonCardContainer>)
};
