import {AutoGrid} from '@consus/react-ui';
import {GroupCardSkeleton} from './GroupCardSkeleton';

/** Familias de distinto tamaño, para que el esqueleto no se lea como una tabla. */
const TILE_PATTERN = [3, 1, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1];

/**
 * Usa la MISMA `AutoGrid` que la lista real, con el mismo `minItemWidth`: si el
 * esqueleto se maqueta aparte, la cantidad de columnas cambia al terminar de
 * cargar y la pantalla salta.
 */
export const HomePageSkeletons = () => (
    <AutoGrid minItemWidth={320} gap={'md'}>
        {TILE_PATTERN.map((tiles, index) => (
            <GroupCardSkeleton key={index} tiles={tiles}/>
        ))}
    </AutoGrid>
);
