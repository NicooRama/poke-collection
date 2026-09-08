import {useState} from 'react';
import {useParams} from 'react-router-dom';
import {PageContainer, PageHeaderBar, PageHeaderRow, PageHeaderTitle, SkeletonSquare} from '@consus/react-ui';
import {history} from '../shared/history';
import {TomyVariant} from './tomyVariant.interface';
import {useInfiniteTomyVariants, useSaveTomyVariant, useTomyVariant, useUpdateTomyVariant} from './tomyVariant.hooks';
import {TomyVariantForm} from './components/TomyVariantForm';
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

/**
 * Alta y edición de una variante Tomy.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Tiene encabezado, y dice cuál de las dos cosas está haciendo (antes era un
 *   `Text size="xlg"`, no un encabezado).
 * · Las variantes ya cargadas del mismo pokémon dejaron de ser una columna
 *   lateral con `@media (max-width: 1024px) { display: none }` —en una tablet o
 *   un teléfono la ayuda que evita cargar dos veces lo mismo no existía— y pasaron
 *   a ser una tarjeta DENTRO del formulario, justo abajo del buscador de pokémon:
 *   aparecen en el momento en que sirven, y la pantalla queda en una sola columna
 *   en cualquier ancho.
 * · Mientras carga se ve el esqueleto del formulario, no un "Cargando variante…"
 *   suelto en una pantalla vacía.
 */
export const TomyVariantFormPage = () => {
    const {id = ''} = useParams<{id: string}>();
    const isEdit = !!id;

    /* Al guardar y seguir con el mismo pokémon, el formulario se remonta para
       arrancar limpio: es lo único que borra el estado interno de Formik. */
    const [formKey, setFormKey] = useState(0);
    const [selectedPokemonNumber, setSelectedPokemonNumber] = useState<number | null>(null);

    const [variant, loading] = useTomyVariant(id);
    const [saveTomyVariant, saving] = useSaveTomyVariant();
    const [updateTomyVariant, updating] = useUpdateTomyVariant();

    const {items: existingVariants} = useInfiniteTomyVariants({pokemonNumber: selectedPokemonNumber});

    const handleSubmit = async (values: TomyVariant, keepPokemon?: boolean) => {
        if (isEdit) {
            await updateTomyVariant({...values, _id: id});
            history.push('/tomy-variants');
            return;
        }

        await saveTomyVariant(values);
        if (!keepPokemon) setFormKey((current) => current + 1);
    };

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={isEdit ? 'Editar variante Tomy' : 'Nueva variante Tomy'}
                                     subtitle={isEdit
                                         ? variant?.variantName
                                         : 'Asociala a un Pokémon y cargá sus fotos'}/>
                </PageHeaderRow>
            </PageHeaderBar>

            {isEdit && loading ? (
                <div className={styles.loading}><SkeletonSquare height={'560px'} width={'100%'}/></div>
            ) : (
                <TomyVariantForm key={formKey}
                                 variant={isEdit && variant ? variant : emptyVariant}
                                 onSubmit={handleSubmit}
                                 submitting={saving || updating}
                                 isEdit={isEdit}
                                 onPokemonChange={setSelectedPokemonNumber}
                                 existingVariants={selectedPokemonNumber ? existingVariants : []}/>
            )}
        </PageContainer>
    );
};
