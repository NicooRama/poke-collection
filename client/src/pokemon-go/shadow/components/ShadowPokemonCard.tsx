import { Card, EditButton, Text, TrashButton, ConfirmationPopoverButton } from '@consus/react-ui';
import { Link } from 'react-router-dom';
import { ShadowPokemon } from '../shadowPokemon.interface';
import { useIsAdmin } from '../../../authentication/role/role.hooks';
import { displayPokemon } from '../../../home/pokemon.utils';

import { PokemonImage } from '../../../pokes/components/PokemonImage/PokemonImage';
import { Pokemon } from '../../../collections/collection.interface';
import styles from './ShadowPokemonCard.module.css';
import {cx} from '../../../shared/styles/cx';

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
        <Card {...props} className={cx(styles.styledCard, (props as {className?: string}).className)}>
            <Text size={'md'} weight='semiBold' textAlign={'center'}>
                #{shadowPokemon.number} - {displayPokemon(shadowPokemon)}
            </Text>
            <PokemonImage src={pokemon?.image?.normal} alt={pokemon?.name} />
            {isAdmin && (
                <div className={cx(styles.buttonsPanel, 'interactive-buttons-panel')}>
                    <Link className={styles.styledLink} to={editUrl}>
                        <EditButton onClick={() => { }} mini variant={'secondary'} size={'sm'} />
                    </Link>
                    <ConfirmationPopoverButton
                        onAccept={() => onRemove(shadowPokemon._id as string)}
                        message={'¿Estás seguro que querés eliminar el pokémon sombra?'}
                    >
                        {({ onClick }) => (
                            <TrashButton onClick={onClick} mini circle={false} size={'sm'} />
                        )}
                    </ConfirmationPopoverButton>
                </div>
            )}
        </Card>
    );
};
