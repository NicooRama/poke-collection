import {AutoGrid, SkeletonSquare} from '@consus/react-ui';

/**
 * El esqueleto de la grilla de colecciones.
 *
 * Usa la MISMA `AutoGrid` que el listado real, con el mismo `minItemWidth`: si
 * el esqueleto se maqueta aparte, la cantidad de columnas cambia al terminar de
 * cargar y la pantalla salta.
 */
export const CollectionCardsSkeletons = () => (
    <AutoGrid minItemWidth={260} gap={'md'}>
        {Array.from({length: 6}).map((_, index) => (
            <SkeletonSquare key={index} height={'150px'} width={'100%'}/>
        ))}
    </AutoGrid>
);
