import {useState} from 'react';
import {Container, Text} from '@consus/react-ui';
import {FormContainer} from '@consus/react-forms';
import styled from 'styled-components';
import {useParams} from 'react-router-dom';
import {history} from '../shared/history';
import {TomyVariant} from './tomyVariant.interface';
import {useInfiniteTomyVariants, useSaveTomyVariant, useTomyVariant, useUpdateTomyVariant} from './tomyVariant.hooks';
import {TomyVariantForm} from './components/TomyVariantForm';
import {TomyVariantCard} from './components/TomyVariantCard';
import {useRemoveTomyVariant} from './tomyVariant.hooks';
import { TomyTinyVariantCard } from './components/TomyTinyVariantCard';

const PageLayout = styled.div`
    display: flex;
    align-items: flex-start;
    gap: ${({theme}: any) => theme.spacing.lg}px;

    @media (max-width: 1024px) {
        flex-direction: column;
    }
`;

const StyledContainer = styled(Container)`
    display: flex;
    flex-direction: column;
    gap: ${({theme}: any) => theme.spacing.md}px;
`;

const FormColumn = styled.div`
    flex: 1;
    min-width: 0;
`;

const SidebarColumn = styled.div`
    width: 200px;
    flex-shrink: 0;
    position: sticky;
    top: ${({theme}: any) => theme.spacing.md}px;
    max-height: 80vh;
    display: flex;
    flex-direction: column;
    gap: ${({theme}: any) => theme.spacing.sm}px;
    overflow: hidden;

    @media (max-width: 1024px) {
        display: none;
    }
`;

const VariantsGrid = styled.div`
    display: flex;
    flex-direction: column;
    gap: ${({theme}: any) => theme.spacing.xs}px;
    overflow-y: auto;
    flex: 1;
`;

const emptyVariant: TomyVariant = {
    region: null,
    pokemonNumber: null,
    pokemonName: '',
    formType: null,
    variantName: '',
    code: null,
    images: [],
};

export const TomyVariantFormPage = () => {
    const {id} = useParams<{ id?: string }>();
    const isEdit = !!id;
    const [formKey, setFormKey] = useState(0);
    const [selectedPokemonNumber, setSelectedPokemonNumber] = useState<number | null>(null);

    const [variant, loading] = useTomyVariant(id || '');
    const [saveTomyVariant, saving] = useSaveTomyVariant();
    const [updateTomyVariant, updating] = useUpdateTomyVariant();
    const [removeTomyVariant] = useRemoveTomyVariant();

    const [existingVariants] = useInfiniteTomyVariants({
        pokemonNumber: selectedPokemonNumber,
    });

    const handleSubmit = async (values: TomyVariant, keepPokemon?: boolean) => {
        if (isEdit) {
            await updateTomyVariant({...values, _id: id});
            history.push('/tomy-variants');
        } else {
            await saveTomyVariant(values);
            if (!keepPokemon) {
                setFormKey((k) => k + 1);
            }
        }
    };

    if (isEdit && loading) {
        return (
            <Container>
                <Text size={'md'}>Cargando variante…</Text>
            </Container>
        );
    }

    return (
        <StyledContainer>
            <Text size={'xlg'} weight={'semiBold'}>
                {isEdit ? 'Editar variante Tomy' : 'Agregar variante Tomy'}
            </Text>
            <PageLayout>
            {selectedPokemonNumber && existingVariants.length > 0 && (
                    <SidebarColumn>
                        <Text size={'sm'} weight={'semiBold'}>
                            Variantes existentes ({existingVariants.length})
                        </Text>
                        <VariantsGrid>
                            {existingVariants.map((v) => (
                                <TomyTinyVariantCard
                                    key={v._id}
                                    variant={v}
                                />
                            ))}
                        </VariantsGrid>
                    </SidebarColumn>
                )}
                <FormColumn>
                    <FormContainer>
                        <TomyVariantForm
                            key={formKey}
                            variant={isEdit && variant ? variant : emptyVariant}
                            onSubmit={handleSubmit}
                            submitting={saving || updating}
                            isEdit={isEdit}
                            onPokemonChange={setSelectedPokemonNumber}
                        />
                    </FormContainer>
                </FormColumn>
            </PageLayout>
        </StyledContainer>
    );
};
