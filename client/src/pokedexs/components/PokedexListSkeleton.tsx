import {AutoGrid, SkeletonSquare} from '@consus/react-ui';

/**
 * El esqueleto del listado.
 *
 * Va dentro de la misma `AutoGrid` que las tarjetas reales y con el alto que
 * ellas terminan midiendo: antes eran seis bloques sueltos de 150px que el
 * contenedor apilaba en una columna, así que al cargar la pantalla saltaba.
 */
const placeholders = Array.from({length: 8});

export const PokedexListSkeleton = () => (
    <AutoGrid minItemWidth={220} gap={'md'}>
        {placeholders.map((_, index) => (
            <SkeletonSquare key={index} height={'118px !important'}/>
        ))}
    </AutoGrid>
);
