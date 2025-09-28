import { Card, EditButton, Text, TrashButton, ConfirmationPopoverButton } from '@consus/react-ui';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { ShadowPokemon } from '../shadowPokemon.interface';
import { useIsAdmin } from '../../../authentication/role/role.hooks';
import { displayPokemon } from '../../../home/pokemon.utils';
import { StrUtils } from '@consus/js-utils';
import { PokemonImage } from '../../../pokes/components/PokemonImage/PokemonImage';
import { Pokemon } from '../../../collections/collection.interface';

const StyledCard = styled(Card)`
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: ${({ theme }: any) => theme.spacing.sm}px;
    padding: ${({ theme }: any) => theme.spacing.sm}px ${({ theme }: any) => theme.spacing.md}px;
    height: 100%;
    box-sizing: border-box;

    &:hover {
        .interactive-buttons-panel {
            opacity: 1;

            svg {
                display: flex;
            }
        }
    }
`;

const ButtonsPanel = styled.div`
    opacity: 0;
    position: absolute;
    top: 12px;
    right: 12px;
    display: flex;
    gap: ${({ theme }: any) => theme.spacing.xs}px;
    align-items: center;
`;

const StyledLink = styled(Link)`
    width: 100%;
    text-decoration: none;
    display: flex;
    flex-direction: column;
    place-items: center;
    justify-content: center;
    transition-duration: 0.3s;
`;

export interface ShadowPokemonCardProps {
    shadowPokemon: ShadowPokemon;
    pokemon: Pokemon;
    editUrl: string;
    onRemove: (id: string) => Promise<any>;
    'data-testid'?: string;
}

export const ShadowPokemonCard = ({ shadowPokemon, pokemon, editUrl, onRemove, ...props }: ShadowPokemonCardProps) => {
    const [isAdmin] = useIsAdmin();

    return (
        <StyledCard {...props}>
            <Text size={'md'} weight='semiBold' textAlign={'center'}>
                #{shadowPokemon.number} - {displayPokemon(shadowPokemon)}
            </Text>
            <PokemonImage src={pokemon?.image?.normal} alt={pokemon?.name} />
            {isAdmin && (
                <ButtonsPanel className='interactive-buttons-panel'>
                    <StyledLink to={editUrl}>
                        <EditButton onClick={() => { }} mini />
                    </StyledLink>
                    <ConfirmationPopoverButton
                        onAccept={() => onRemove(shadowPokemon._id as string)}
                        message={'¿Estás seguro que querés eliminar el pokémon sombra?'}
                    >
                        {({ onClick }) => (
                            <TrashButton onClick={onClick} mini circle={false} variant='primary' />
                        )}
                    </ConfirmationPopoverButton>
                </ButtonsPanel>
            )}
        </StyledCard>
    );
};
