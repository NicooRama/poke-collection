import {Badge, Card, Heading, Text, VisuallyHidden} from '@consus/react-ui';
import {Link} from 'react-router-dom';
import {PokemonVariant} from '../../collections/collection.interface';
import {variantIconMap} from '../../collections/collection.utils';
import {StatusDot} from '../../core/components/StatusFilter/StatusDot';
import {Status} from '../../groups/group.interface';
import {displayPokemon, statusToDisplay} from '../../home/pokemon.utils';
import {CollectionStatus, CollectionStatusEntry} from '../pokemonOverview.interface';
import styles from './CollectionStatusCard.module.css';

const VARIANTS: {value: PokemonVariant; label: string}[] = [
    {value: 'normal', label: 'Normal'},
    {value: 'shiny', label: 'Shiny'},
];

const typeLabels: Record<CollectionStatus['type'], string | null> = {
    normal: null,
    shadow: 'Shadow',
    dynamax: 'Dynamax',
};

/** Una fila vacía: lo que muestra una colección para una variante nunca marcada. */
const emptyEntry = (variant: PokemonVariant): CollectionStatusEntry => ({
    variant,
    gender: 'male',
    form: null,
    status: 'pending',
    quantity: 0,
    observations: [],
    isFromGo: false,
    alpha: false,
    variantStatuses: {},
});

/**
 * Las filas de una variante (normal o shiny).
 *
 * Normalmente es una: el pokémon marcado en esa variante. Pero una colección
 * puede tener registros separados por género (la hembra de Pikachu) o por forma
 * (Vulpix de Alola), y cada uno lleva su propio estado — juntarlos en uno solo
 * escondería que la hembra todavía falta. Sin ningún registro, la fila existe
 * igual y dice "Faltante": que no esté marcado ES el dato.
 */
const rowsFor = (entries: CollectionStatusEntry[], variant: PokemonVariant) => {
    const matches = entries.filter((entry) => entry.variant === variant);
    return matches.length > 0 ? matches : [emptyEntry(variant)];
};

const rowLabel = (entry: CollectionStatusEntry, variantLabel: string) => {
    const parts = [variantLabel];
    if (entry.gender === 'female') parts.push('♀');
    if (entry.form) parts.push(displayPokemon({name: entry.form}));
    return parts.join(' · ');
};

const StatusLabel = ({status}: {status: Status}) => (
    <span className={styles.status}>
        <StatusDot status={status}/>
        <Text size={'xs'}>{statusToDisplay(status)}</Text>
    </span>
);

interface Props {
    collection: CollectionStatus;
}

/**
 * Cómo viene el pokémon en UNA colección: normal y shiny, y en cada una el
 * estado de cada variante que la colección trackea (shadow, lucky, hundo…).
 */
export const CollectionStatusCard = ({collection}: Props) => {
    const typeLabel = typeLabels[collection.type];

    return (
        <Card as={'article'} className={styles.card}>
            <div className={styles.head}>
                <Heading level={3} size={'xs'} lines={2}>
                    <Link className={styles.link} to={`/colecciones/${collection.collectionId}`}>{collection.name}</Link>
                </Heading>
                {typeLabel && <Badge intent={'neutral'} variant={'soft'} size={'sm'}>{typeLabel}</Badge>}
            </div>

            <table className={styles.table}>
                <thead>
                    <tr>
                        {/* Sin encabezado visible: la primera columna ya dice qué es cada fila. */}
                        <th scope={'col'}><VisuallyHidden>Versión</VisuallyHidden></th>
                        <th scope={'col'}>Estado</th>
                        {collection.variants.map((variant) => (
                            <th scope={'col'} key={variant.type} title={variant.name}>
                                {variantIconMap[variant.type as keyof typeof variantIconMap]
                                    ? <img className={styles.variantIcon}
                                           src={variantIconMap[variant.type as keyof typeof variantIconMap]}
                                           alt={variant.name}/>
                                    : variant.name}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {VARIANTS.flatMap(({value, label}) => rowsFor(collection.entries, value).map((entry, index) => (
                        <tr key={`${value}-${entry.gender}-${entry.form ?? ''}-${index}`}>
                            <th scope={'row'}>
                                <Text size={'xs'} weight={'semiBold'}>{rowLabel(entry, label)}</Text>
                                {/* La cantidad y las marcas de GO/alfa son del registro, no de
                                    una variante: van al lado del nombre de la fila. */}
                                {(entry.quantity > 1 || entry.isFromGo || entry.alpha) && (
                                    <span className={styles.flags}>
                                        {entry.quantity > 1 && <Badge intent={'neutral'} variant={'soft'} size={'sm'}>×{entry.quantity}</Badge>}
                                        {entry.isFromGo && <Badge intent={'info'} variant={'soft'} size={'sm'}>GO</Badge>}
                                        {entry.alpha && <Badge intent={'danger'} variant={'soft'} size={'sm'}>Alfa</Badge>}
                                    </span>
                                )}
                            </th>
                            <td><StatusLabel status={entry.status}/></td>
                            {collection.variants.map((variant) => {
                                const status = (entry.variantStatuses[variant.type] || 'pending') as Status;
                                return (
                                    <td key={variant.type}>
                                        <StatusDot status={status} label={`${variant.name}: ${statusToDisplay(status)}`}/>
                                    </td>
                                );
                            })}
                        </tr>
                    )))}
                </tbody>
            </table>
        </Card>
    );
};
