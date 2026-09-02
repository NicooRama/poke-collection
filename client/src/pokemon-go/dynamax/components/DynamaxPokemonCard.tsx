import { Card, EditButton, Text, TrashButton, ConfirmationPopoverButton } from '@consus/react-ui';
import { Link } from 'react-router-dom';
import { DynamaxPokemon } from '../dynamaxPokemon.interface';
import { useIsAdmin } from '../../../authentication/role/role.hooks';
import { displayPokemon } from '../../../home/pokemon.utils';
import { StrUtils } from '@consus/js-utils';
import { PokemonImage } from '../../../pokes/components/PokemonImage/PokemonImage';
import { Pokemon } from '../../../collections/collection.interface';
import styles from './DynamaxPokemonCard.module.css';
import {cx} from '../../../shared/styles/cx';

export interface DynamaxPokemonCardProps {
    dynamaxPokemon: DynamaxPokemon;
    pokemon: Pokemon;
    editUrl: string;
    onRemove: (id: string) => Promise<any>;
    'data-testid'?: string;
}

export const DynamaxPokemonCard = ({ dynamaxPokemon, pokemon, editUrl, onRemove, ...props }: DynamaxPokemonCardProps) => {
    const [isAdmin] = useIsAdmin();

    return (
        <Card {...props} className={cx(styles.styledCard, (props as {className?: string}).className)}>
            <Text size={'md'} weight='semiBold' textAlign={'center'}>
                #{dynamaxPokemon.number} - {displayPokemon(dynamaxPokemon)}
            </Text>
            <PokemonImage src={pokemon?.image?.normal} alt={pokemon?.name} />
            <Text size={'sm'} textAlign={'center'} color='fade'>
                {StrUtils.firstCapitalize(dynamaxPokemon.type)}
            </Text>
            {isAdmin && (
                <div className={cx(styles.buttonsPanel, 'interactive-buttons-panel')}>
                    <Link className={styles.styledLink} to={editUrl}>
                        <EditButton onClick={() => { }} mini variant={'secondary'} size={'sm'} />
                    </Link>
                    <ConfirmationPopoverButton
                        onAccept={() => onRemove(dynamaxPokemon._id as string)}
                        message={'¿Estás seguro que querés eliminar el pokémon dinamax?'}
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