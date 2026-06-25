import {Container, GridContainer, Input, NewEntityCard, SkeletonLoader, Text} from '@consus/react-ui';
import {useEffect, useState} from 'react';
import styled from 'styled-components';
import {useInView} from 'react-intersection-observer';
import {StrUtils} from '@consus/js-utils';
import {history} from '../shared/history';
import {TomyVariant, TOMY_REGIONS} from './tomyVariant.interface';
import {useInfiniteTomyVariants, useRemoveTomyVariant} from './tomyVariant.hooks';
import {TomyVariantCard} from './components/TomyVariantCard';
import {useIsAdmin} from '../authentication/role/role.hooks';

const Content = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({theme}: any) => theme.spacing.sm}px;
`

const Filters = styled.div`
    display: grid;
    grid-template-columns: 1fr 200px;
    gap: ${({theme}: any) => theme.spacing.sm}px;
`

const Select = styled.select`
    height: 40px;
    border-radius: ${({theme}: any) => theme.borderRadius}px;
    border: 1px solid ${({theme}: any) => theme.colors.border};
    padding: 0 ${({theme}: any) => theme.spacing.sm}px;
    background-color: ${({theme}: any) => theme.colors.body};
`

const StyledNewEntityCard = styled(NewEntityCard)`
    height: 100%;
    min-height: 180px;
    box-sizing: border-box;
    display: flex;
    justify-content: center;
    align-items: center;
`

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
            <Content>
                <Text size={'xlg'} weight={'semiBold'}>Variantes Tomy</Text>

                <Filters>
                    <Input
                        placeholder={'Buscar por Pokémon'}
                        value={search}
                        onChange={(e: any) => setSearch(e.target.value)}
                    />
                    <Select value={region} onChange={(e) => setRegion(e.target.value)}>
                        <option value={''}>Todas las regiones</option>
                        {TOMY_REGIONS.map((current) => (
                            <option key={current} value={current}>{StrUtils.firstCapitalize(current)}</option>
                        ))}
                    </Select>
                </Filters>

                <GridContainer columns={4}>
                    {isAdmin && (
                        <StyledNewEntityCard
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
            </Content>
        </Container>
    );
};
