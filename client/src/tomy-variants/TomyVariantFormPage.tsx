import {Container, Text} from '@consus/react-ui';
import {FormContainer} from '@consus/react-forms';
import {useParams} from 'react-router-dom';
import {history} from '../shared/history';
import {TomyVariant} from './tomyVariant.interface';
import {useSaveTomyVariant, useTomyVariant, useUpdateTomyVariant} from './tomyVariant.hooks';
import {TomyVariantForm} from './components/TomyVariantForm';

const emptyVariant: TomyVariant = {
    region: null,
    pokemonNumber: null,
    pokemonName: '',
    formType: null,
    variantName: '',
    images: [],
};

export const TomyVariantFormPage = () => {
    const {id} = useParams<{ id?: string }>();
    const isEdit = !!id;

    const [variant, loading] = useTomyVariant(id || '');
    const [saveTomyVariant, saving] = useSaveTomyVariant();
    const [updateTomyVariant, updating] = useUpdateTomyVariant();

    const handleSubmit = async (values: TomyVariant) => {
        if (isEdit) {
            await updateTomyVariant({...values, _id: id});
        } else {
            await saveTomyVariant(values);
        }
        history.push('/tomy-variants');
    };

    if (isEdit && loading) {
        return (
            <Container>
                <Text size={'md'}>Cargando variante…</Text>
            </Container>
        );
    }

    return (
        <Container>
            <FormContainer>
                <Text size={'xlg'} weight={'semiBold'}>
                    {isEdit ? 'Editar variante Tomy' : 'Agregar variante Tomy'}
                </Text>
                <TomyVariantForm
                    variant={isEdit && variant ? variant : emptyVariant}
                    onSubmit={handleSubmit}
                    submitting={saving || updating}
                />
            </FormContainer>
        </Container>
    );
};
