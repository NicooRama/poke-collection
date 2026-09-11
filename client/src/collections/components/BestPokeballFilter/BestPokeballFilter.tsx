import {Text} from '@consus/react-ui';
import {usePokeballs} from '../../../pokeballs/pokeball.hooks';
import {PokeballImage} from '../../../pokeballs/components/PokeballImage';
import {useQueryFilters} from '../../../core/hooks/useQueryFilters';
import styles from './BestPokeballFilter.module.css';

/**
 * Deja sólo los pokémon cuya MEJOR pokeball —la primera de la lista, la que se
 * ve en la tarjeta— es la elegida.
 *
 * El filtro viaja en la query string (`bestPokeball`) y lo resuelve el backend:
 * la grilla se pagina de a páginas con scroll infinito, así que filtrar acá lo
 * ya traído dejaría pantallas casi vacías y un contador que no cierra.
 *
 * Volver a tocar la pokeball activa la desmarca, igual que región y forma.
 */
export const BestPokeballFilter = () => {
    const [pokeballs, loading] = usePokeballs();
    const {params, selectFilter} = useQueryFilters();
    const selected = params.bestPokeball as string | undefined;

    if (pokeballs.length === 0) {
        return (
            <Text size={'sm'} color={'muted'}>
                {loading ? 'Cargando pokeballs…' : 'No hay pokeballs cargadas.'}
            </Text>
        );
    }

    return (
        <div className={styles.grid}>
            {pokeballs.map((pokeball) => (
                <button key={pokeball.key}
                        type={'button'}
                        className={styles.option}
                        data-selected={selected === pokeball.key || undefined}
                        onClick={() => selectFilter('bestPokeball', pokeball.key)}>
                    <PokeballImage pokeball={pokeball} size={28}/>
                    <Text size={'xs'} align={'center'} lines={2}>{pokeball.name}</Text>
                </button>
            ))}
        </div>
    );
};
