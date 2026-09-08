import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {
    AutoGrid,
    Button,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SkeletonLoader,
    StickyActionBar,
    Text,
} from '@consus/react-ui';
import {useGenerations, useInitGeneration} from '../generation.hooks';
import {GenerationCard} from '../components/GenerationCard';
import {Generation} from '../generation.interface';
import {GenerationCardSkeletons} from './GenerationCardSkeletons';
import styles from './SelectGenerationPage.module.css';

/**
 * Elegir hasta qué generación se va a coleccionar. Es una decisión de una sola
 * vez: no se puede cambiar después.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · El título es un `<h1>`; era un `Text size="xlg"`.
 * · La advertencia de que NO se puede cambiar iba en mayúsculas en medio de un
 *   párrafo. Ahora está separada y al lado del botón que la ejecuta, que es
 *   donde importa.
 * · "Iniciar" vive en una `StickyActionBar` y dice qué generación va a iniciar.
 *   Estaba al final de una grilla de nueve tarjetas.
 * · El `map` no tenía `key` en el elemento de afuera: estaba en la tarjeta
 *   interna, que no es la que React reconcilia.
 */
export const SelectGenerationPage = () => {
    const [generations, loading] = useGenerations();
    const [initGeneration, initing] = useInitGeneration();
    const [selected, setSelected] = useState<Generation | undefined>(undefined);
    const navigate = useNavigate();

    const handleInit = () => {
        initGeneration(selected?.number);
        navigate('/inicializar/iniciando');
    };

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Iniciá tu colección'}
                                     subtitle={'Elegí hasta qué generación querés coleccionar'}/>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                <AutoGrid minItemWidth={200} gap={'md'}>
                    <SkeletonLoader skeleton={<GenerationCardSkeletons/>} loading={loading}>
                        {generations.map((generation: Generation) => (
                            <GenerationCard key={generation._id}
                                            generation={generation}
                                            active={selected?._id === generation._id}
                                            onSelect={() => setSelected(generation)}/>
                        ))}
                    </SkeletonLoader>
                </AutoGrid>
            </div>

            <StickyActionBar>
                <div className={styles.actions}>
                    <Text size={'xs'} color={'muted'}>
                        No vas a poder cambiarlo más adelante.
                    </Text>
                    <Button onClick={handleInit} loading={initing} disabled={!selected}>
                        {selected ? `Iniciar hasta la ${selected.number}ª` : 'Iniciar'}
                    </Button>
                </div>
            </StickyActionBar>
        </PageContainer>
    );
};
