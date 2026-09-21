import {Meter, Text} from '@consus/react-ui';
import {PokemonOverview} from '../pokemonOverview.interface';
import {MAX_BASE_STAT, statLabel} from '../pokemonOverview.utils';
import styles from './PokemonStats.module.css';

/**
 * Las stats base, cada una con su barra.
 *
 * La barra se mide contra 255, el techo real de una stat base, y no contra la
 * más alta del propio pokémon: si no, la stat más alta de un Magikarp llenaría
 * la barra igual que la de un Mewtwo, y la barra dejaría de comparar nada.
 */
export const PokemonStats = ({stats}: {stats: PokemonOverview['stats']}) => {
    const total = stats.reduce((sum, stat) => sum + stat.base, 0);

    return (
        <div className={styles.stats}>
            {stats.map((stat) => (
                <div className={styles.row} key={stat.name}>
                    <Text size={'xs'} color={'muted'} className={styles.label}>{statLabel(stat.name)}</Text>
                    <Text size={'sm'} weight={'semiBold'} className={styles.value}>{stat.base}</Text>
                    <Meter value={stat.base}
                           max={MAX_BASE_STAT}
                           label={statLabel(stat.name)}
                           valueText={`${stat.base} de ${MAX_BASE_STAT}`}
                           intent={stat.base >= 100 ? 'success' : stat.base >= 60 ? 'brand' : 'warning'}/>
                    {stat.effort > 0 && (
                        <Text size={'xxs'} color={'muted'} title={'Puntos de esfuerzo que otorga al derrotarlo'}>
                            +{stat.effort} EV
                        </Text>
                    )}
                </div>
            ))}
            <div className={styles.total}>
                <Text size={'xs'} color={'muted'}>Total</Text>
                <Text size={'sm'} weight={'bold'}>{total}</Text>
            </div>
        </div>
    );
};
