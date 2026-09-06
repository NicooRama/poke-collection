import {Text} from "@consus/react-ui";
import {FlexContainer, GridContainer} from "../../../lib/@consus/react-ui/legacy";
import { Pokemon, EvolutionCondition } from '../../collection.interface';
import { PokemonVariant } from '../../../pokemon-pokeballs/pokemonPokeballs.interface';
import { PokemonPokeballsList } from '../../../pokemon-pokeballs/components/PokemonPokeballsList';
import { GamesList } from '../GamesList/GamesList';
import { EvolutionDetails } from '../../../pokedexs/components/EvolutionDetails/EvolutionDetails';
import { displayPokemon } from '../../../home/pokemon.utils';
import { cx } from '../../../shared/styles/cx';
import styles from './PokemonDetailsInfo.module.css';

export interface PokemonDetailsInfoProps {
    pokemon: Pokemon;
    variant: PokemonVariant;
    evolutionCondition?: EvolutionCondition;
}

export const PokemonDetailsInfo = ({ pokemon, variant, evolutionCondition }: PokemonDetailsInfoProps) => {
    const formName = pokemon.form || pokemon.forms?.[0]?.name;

    return (
        <FlexContainer direction="column" gap="sm">
            <Text size="xs" textAlign="center">Best pokeballs</Text>
            <PokemonPokeballsList pokemon={pokemon} variant={variant} formName={formName} />

            <Text size="xs" textAlign="center">Games</Text>
            <GamesList pokemon={pokemon} />

            <Text size="xs" textAlign="center">
                {evolutionCondition?.ancestorPokemonName
                    ? `Evoluciona de ${displayPokemon({ name: evolutionCondition.ancestorPokemonName } as Pokemon)} al`
                    : 'Evolución'}
            </Text>
            <FlexContainer className={cx(styles.informationSquare, styles.evolutionSquare)}>
                <EvolutionDetails evolutionCondition={evolutionCondition!} />
            </FlexContainer>

            <Text size="xs" textAlign="center">Information</Text>
            <GridContainer columns={4}>
                <FlexContainer className={styles.informationSquare} direction="column" gap="sm">
                    <Text size="xxs" textAlign="center">ID</Text>
                    <Text size="xs" textAlign="center">{pokemon.id}</Text>
                </FlexContainer>
                <FlexContainer className={styles.informationSquare} direction="column" gap="sm">
                    <Text size="xxs" textAlign="center">Specie ID</Text>
                    <Text size="xs" textAlign="center">{pokemon.specieId}</Text>
                </FlexContainer>
                <FlexContainer className={styles.informationSquare} direction="column" gap="sm">
                    <Text size="xxs" textAlign="center">Ev. ID</Text>
                    <Text size="xs" textAlign="center">{pokemon.evolutionChainId}</Text>
                </FlexContainer>
                <FlexContainer className={styles.informationSquare} direction="column" gap="sm">
                    <Text size="xxs" textAlign="center">Gen</Text>
                    <Text size="xs" textAlign="center">{pokemon.generation}</Text>
                </FlexContainer>
            </GridContainer>
        </FlexContainer>
    );
};
