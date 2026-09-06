import {Card, SkeletonSquare, Stat} from '@consus/react-ui';
import {TotalChart} from './TotalChart';
import {DonationButton} from '../../shared/components/donation-button/DonationButton';
import {Summary} from '../../groups/group.interface';
import styles from './SummaryHeader.module.css';

interface Props {
    summary: Summary;
    loading: boolean;
}

/**
 * El resumen de la colección: cómo viene el progreso y de qué tipo es lo que hay.
 *
 * ─── Por qué sigue habiendo un anillo de recharts ────────────────────────────
 * La librería trae `ProgressRing`, pero muestra UN porcentaje. Acá el dato son
 * cuatro estados repartidos sobre el total, y esa proporción es justo lo que se
 * viene a mirar: cambiarlo por un anillo de "conseguidas / total" perdería el
 * reparto entre en camino, faltantes y perfectas.
 *
 * ─── Los cuatro números de abajo son `Stat` ──────────────────────────────────
 * Eran pares de `Text` armados a mano con el valor y el rótulo en la misma
 * línea. `Stat` los pone en el orden del sistema —rótulo arriba en versalitas,
 * número abajo— que es el que deja saltear el rótulo de un vistazo cuando ya se
 * sabe qué es.
 */
export const SummaryHeader = ({summary, loading}: Props) => {
    if (loading) {
        return <SkeletonSquare width={'100%'} height={'110px'}/>;
    }

    const stats = [
        {label: 'Originales', value: summary.isOriginal || 0},
        {label: 'Bootlegs', value: summary.isBootLeg || 0},
        {label: 'Vintage', value: summary.isVintage || 0},
        {label: 'Con caja', value: summary.withBox || 0},
    ];

    return (
        /* `direction="row"` es de la librería y no del CSS: `Card` es una columna
           flex por defecto, así que un `display: flex` propio no alcanzaba —
           seguía apilando, y el `align-items: center` que tenía al lado dejaba el
           anillo y los números flotando en el medio de la tarjeta. */
        <Card direction={'row'} className={styles.headerCard}>
            <TotalChart summary={summary}/>
            <div className={styles.stats}>
                {stats.map((stat) => (
                    <Stat key={stat.label} label={stat.label} value={stat.value} size={'sm'}/>
                ))}
            </div>
            <div className={styles.spacer}>
                <DonationButton/>
            </div>
        </Card>
    );
};
