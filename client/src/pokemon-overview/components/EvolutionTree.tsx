import {Badge, Text} from '@consus/react-ui';
import {Link} from 'react-router-dom';
import {faArrowRight} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {PokemonVariant} from '../../collections/collection.interface';
import {displayPokemon} from '../../home/pokemon.utils';
import {PokemonImage} from '../../pokes/components/PokemonImage/PokemonImage';
import {EvolutionDetails} from '../../pokedexs/components/EvolutionDetails/EvolutionDetails';
import {display} from '../pokemonOverview.utils';
import {EvolutionNode, EvolutionTree as Tree} from '../pokemonOverview.interface';
import styles from './EvolutionTree.module.css';

interface Props {
    tree: Tree;
    /**
     * La ESPECIE que se está mirando, para marcarla dentro de su familia.
     *
     * Por especie y no por id de pokémon: entrando por una mega o una forma
     * regional —que tienen id 10xxx— ningún nodo del árbol coincidiría, y la
     * familia se dibujaba sin resaltar nada.
     */
    currentSpecieId: number;
    variant: PokemonVariant;
}

const Stage = ({node, currentSpecieId, variant}: {node: EvolutionNode; currentSpecieId: number; variant: PokemonVariant}) => {
    const isCurrent = node.specieId === currentSpecieId;

    return (
        <figure className={styles.stage} data-current={isCurrent || undefined}>
            {/* El que se está mirando no se enlaza a sí mismo. */}
            {isCurrent ? (
                <span className={styles.pokemon}>
                    <PokemonImage src={node.image?.[variant]} alt={''} size={72}/>
                    <Text size={'xs'} weight={'semiBold'} align={'center'}>{displayPokemon(node)}</Text>
                </span>
            ) : (
                <Link className={styles.pokemon} to={`/pokemon-overview/${node.pokemonId}${variant === 'shiny' ? '?variant=shiny' : ''}`}>
                    <PokemonImage src={node.image?.[variant]} alt={''} size={72}/>
                    <Text size={'xs'} align={'center'}>{displayPokemon(node)}</Text>
                </Link>
            )}
            {node.isBaby && <Badge intent={'neutral'} variant={'soft'} size={'sm'}>Bebé</Badge>}
        </figure>
    );
};

/**
 * Una rama: el nodo, y a su derecha cada evolución con la condición en el medio.
 *
 * Es recursivo porque la cadena no tiene profundidad fija —hay de una, dos y
 * tres etapas— y porque ramifica: Eevee cuelga de ocho, Wurmple de dos.
 */
const Branch = ({node, currentSpecieId, variant}: {node: EvolutionNode; currentSpecieId: number; variant: PokemonVariant}) => (
    <div className={styles.branch}>
        <Stage node={node} currentSpecieId={currentSpecieId} variant={variant}/>

        {node.evolvesTo.length > 0 && (
            <ul className={styles.children}>
                {node.evolvesTo.map((child) => (
                    <li className={styles.child} key={child.pokemonId}>
                        <div className={styles.arrow}>
                            <FontAwesomeIcon icon={faArrowRight} aria-hidden={true}/>
                            {/* La condición para llegar a ESE hijo: nivel, objeto,
                                intercambio, felicidad, hora del día. */}
                            <EvolutionDetails evolutionCondition={child.condition ?? undefined}/>
                        </div>
                        <Branch node={child} currentSpecieId={currentSpecieId} variant={variant}/>
                    </li>
                ))}
            </ul>
        )}
    </div>
);

/**
 * El árbol evolutivo de la familia, con el pokémon actual resaltado.
 *
 * Muestra la cadena ENTERA y no sólo lo que sigue: entrando por Wartortle, la
 * pregunta es tanto en qué termina como de dónde sale.
 */
export const EvolutionTree = ({tree, currentSpecieId, variant}: Props) => (
    <div className={styles.tree}>
        <Branch node={tree.root} currentSpecieId={currentSpecieId} variant={variant}/>
        {tree.babyTriggerItem && (
            <Text size={'xs'} color={'muted'}>
                Para criar al bebé de esta familia hace falta {display(tree.babyTriggerItem)}.
            </Text>
        )}
    </div>
);
