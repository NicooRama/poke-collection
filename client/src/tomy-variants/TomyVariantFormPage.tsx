import {useState} from 'react';
import {Text} from "@consus/react-ui";
import {Container} from "../lib/@consus/react-ui/legacy";
import {FormContainer} from '@consus/react-forms';
import {useParams} from 'react-router-dom';
import {history} from '../shared/history';
import {TomyVariant} from './tomyVariant.interface';
import {useInfiniteTomyVariants, useSaveTomyVariant, useTomyVariant, useUpdateTomyVariant} from './tomyVariant.hooks';
import {TomyVariantForm} from './components/TomyVariantForm';

import {useRemoveTomyVariant} from './tomyVariant.hooks';
import { TomyTinyVariantCard } from './components/TomyTinyVariantCard';

import styles from './TomyVariantFormPage.module.css';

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
    const {id = ''} = useParams<{id: string }>();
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
        <Container className={styles.styledContainer}>
            <Text size={'xlg'} weight={'semiBold'}>
                {isEdit ? 'Editar variante Tomy' : 'Agregar variante Tomy'}
            </Text>
            <div className={styles.pageLayout}>
            {selectedPokemonNumber && existingVariants.length > 0 && (
                    <div className={styles.sidebarColumn}>
                        <Text size={'sm'} weight={'semiBold'}>
                            Variantes existentes ({existingVariants.length})
                        </Text>
                        <div className={styles.variantsGrid}>
                            {existingVariants.map((v) => (
                                <TomyTinyVariantCard
                                    key={v._id}
                                    variant={v}
                                />
                            ))}
                        </div>
                    </div>
                )}
                <div className={styles.formColumn}>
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
                </div>
            </div>
        </Container>
    );
};
