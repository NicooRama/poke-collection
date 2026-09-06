import {Input, NewEntityCard, SkeletonLoader, Text} from "@consus/react-ui";
import {Container, GridContainer} from "../lib/@consus/react-ui/legacy";
import {useEffect, useState} from 'react';
import {useInView} from 'react-intersection-observer';
import {StrUtils} from '@consus/js-utils';
import {history} from '../shared/history';
import {TomyVariant, TOMY_REGIONS} from './tomyVariant.interface';
import {useInfiniteTomyVariants, useRemoveTomyVariant} from './tomyVariant.hooks';
import {TomyVariantCard} from './components/TomyVariantCard';
import {useIsAdmin} from '../authentication/role/role.hooks';
import styles from './TomyVariantListPage.module.css';

export const TomyVariantListPage = () => {
    const [region, setRegion] = useState('');
    const [search, setSearch] = useState('');

    const [isAdmin] = useIsAdmin();
    const [variants, loading, fetching, fetchNextPage] = useInfiniteTomyVariants({region, search});
    const [removeTomyVariant] = useRemoveTomyVariant();

    const {ref: loadMoreRef, inView} = useInView();

    useEffect(() => {
        if (inView) fetchNextPage();
    }, [inView]);

    return (
        <Container>
            <div className={styles.content}>
                <Text size={'xlg'} weight={'semiBold'}>Variantes Tomy</Text>
                <div className={styles.filters}>
                    <Input
                        placeholder={'Buscar por Pokémon'}
                        value={search}
                        onChange={(e: any) => setSearch(e.target.value)}
                    />
                    <select className={styles.select} value={region} onChange={(e) => setRegion(e.target.value)}>
                        <option value={''}>Todas las regiones</option>
                        {TOMY_REGIONS.map((current) => (
                            <option key={current} value={current}>{StrUtils.firstCapitalize(current)}</option>
                        ))}
                    </select>
                </div>

                <GridContainer columns={4}>
                    {isAdmin && (
                        <NewEntityCard className={styles.styledNewEntityCard}
                            description={'Agregar variante Tomy'}
                            onClick={() => history.push('/tomy-variants/nuevo')}
                        />
                    )}
                    <SkeletonLoader loading={loading} skeleton={<div/>}>
                        {variants.map((variant: TomyVariant) => (
                            <TomyVariantCard
                                key={variant._id}
                                variant={variant}
                                editUrl={`/tomy-variants/${variant._id}/editar`}
                                onRemove={removeTomyVariant}
                            />
                        ))}
                    </SkeletonLoader>
                </GridContainer>

                {fetching && !loading && <Text size={'sm'} color={'fade'}>Cargando…</Text>}
                <div ref={loadMoreRef}/>
            </div>
        </Container>
    );
};
