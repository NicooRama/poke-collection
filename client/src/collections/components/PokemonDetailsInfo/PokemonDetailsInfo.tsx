import styled from 'styled-components';
import { FlexContainer, GridContainer, Text } from '@consus/react-ui';
import { Pokemon, EvolutionCondition } from '../../collection.interface';
import { PokemonVariant } from '../../../pokemon-pokeballs/pokemonPokeballs.interface';
import { PokemonPokeballsList } from '../../../pokemon-pokeballs/components/PokemonPokeballsList';
import { GamesList } from '../GamesList/GamesList';
import { EvolutionDetails } from '../../../pokedexs/components/EvolutionDetails/EvolutionDetails';
import { displayPokemon } from '../../../home/pokemon.utils';

const InformationSquare = styled(FlexContainer)`
    border: 1px solid ${({ theme }: any) => theme.colors.gray.darkest};
    border-radius: ${({ theme }: any) => theme.borderRadius}px;
    padding: ${({ theme }: any) => theme.spacing.xxs}px;
    justify-content: center;
`;

const EvolutionInformationSquare = styled(InformationSquare)`
    width: fit-content;
    align-self: center;
    padding: ${({ theme }: any) => theme.spacing.xxs}px ${({ theme }: any) => theme.spacing.xs}px;
    min-height: 19px;
    align-items: center;
`;

export interface PokemonDetailsInfoProps {
    pokemon: Pokemon;
    variant: PokemonVariant;
    evolutionCondition?: EvolutionCondition;
}

export const PokemonDetailsInfo = ({ pokemon, variant, evolutionCondition }: PokemonDetailsInfoProps) => {
    const formName = pokemon.form || pokemon.forms?.[0]?.name;

    return (
        <FlexContainer direction="column" gap="xs">
            <Text size="xs" textAlign="center">Best pokeballs</Text>
            <PokemonPokeballsList pokemon={pokemon} variant={variant} formName={formName} />

            <Text size="xs" textAlign="center">Games</Text>
            <GamesList pokemon={pokemon} />

            <Text size="xs" textAlign="center">
                {evolutionCondition?.ancestorPokemonName
                    ? `Evoluciona de ${displayPokemon({ name: evolutionCondition.ancestorPokemonName } as Pokemon)} al`
                    : 'Evolución'}
            </Text>
            <EvolutionInformationSquare>
                <EvolutionDetails evolutionCondition={evolutionCondition!} />
            </EvolutionInformationSquare>

            <Text size="xs" textAlign="center">Information</Text>
            <GridContainer columns={4}>
                <InformationSquare direction="column" gap="xs">
                    <Text size="xxs" textAlign="center">ID</Text>
                    <Text size="xs" textAlign="center">{pokemon.id}</Text>
                </InformationSquare>
                <InformationSquare direction="column" gap="xs">
                    <Text size="xxs" textAlign="center">Specie ID</Text>
                    <Text size="xs" textAlign="center">{pokemon.specieId}</Text>
                </InformationSquare>
                <InformationSquare direction="column" gap="xs">
                    <Text size="xxs" textAlign="center">Ev. ID</Text>
                    <Text size="xs" textAlign="center">{pokemon.evolutionChainId}</Text>
                </InformationSquare>
                <InformationSquare direction="column" gap="xs">
                    <Text size="xxs" textAlign="center">Gen</Text>
                    <Text size="xs" textAlign="center">{pokemon.generation}</Text>
                </InformationSquare>
            </GridContainer>
        </FlexContainer>
    );
};
