import { Card, EditButton, Text, TrashButton, ConfirmationPopoverButton } from '@consus/react-ui';
import { Link } from 'react-router-dom';
import { PokemonForm } from '../pokemonForm.interface';
import { useIsAdmin } from '../../authentication/role/role.hooks';
import { displayPokemon } from '../../home/pokemon.utils';
import { PokemonImage } from '../../pokes/components/PokemonImage/PokemonImage';
import { PokemonVariant } from '../../collections/collection.interface';
import styles from './PokemonFormCard.module.css';
import {cx} from '../../shared/styles/cx';

export interface PokemonFormCardProps {
    pokemonForm: PokemonForm;
    variant: PokemonVariant;
    editUrl: string;
    onRemove: (id: string) => Promise<any>;
    'data-testid'?: string;
}

export const PokemonFormCard = ({ pokemonForm, variant, editUrl, onRemove, ...props }: PokemonFormCardProps) => {
    const [isAdmin] = useIsAdmin();

    return (
        <Card {...props} className={cx(styles.styledCard, (props as {className?: string}).className)}>
            <Text size={'md'} weight='semiBold' textAlign={'center'}>
                #{pokemonForm.pokemonId} ({pokemonForm.order}) - {displayPokemon(pokemonForm as any)}
            </Text>
            <PokemonImage src={pokemonForm.image?.[variant]} alt={pokemonForm.name} />
            {isAdmin && (
                <div className={cx(styles.buttonsPanel, 'interactive-buttons-panel')}>
                    <Link className={styles.styledLink} to={editUrl}>
                        <EditButton onClick={() => { }} mini variant={'secondary'} size={'sm'} />
                    </Link>
                    <ConfirmationPopoverButton
                        onAccept={() => onRemove(pokemonForm._id as string)}
                        message={'¿Estás seguro que querés eliminar la forma de pokémon?'}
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
