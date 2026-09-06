import {useParams} from 'react-router-dom';
import {PageContainer, PageHeaderBar, PageHeaderRow, PageHeaderTitle} from '@consus/react-ui';
import {useCollection, useSaveCollection, useUpdateCollection} from './collection.hooks';
import {CollectionForm} from './components/CollectionForm/CollectionForm';
import {CollectionFormSkeleton} from './components/CollectionForm/CollectionFormSkeleton';
import styles from './CollectionFormPage.module.css';

interface Props {
    editMode?: boolean;
}

/**
 * Alta y edición de una colección.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Tiene encabezado, y dice cuál de las dos cosas está haciendo. El único
 *   título que había vivía adentro del formulario y decía "Nueva colección"
 *   siempre — también al editar una existente.
 * · El esqueleto de carga sólo tapa el formulario. Antes envolvía la página
 *   entera, así que mientras cargaba no había ni título.
 *
 * El `SkeletonLoader` de la librería no se usa acá a propósito: mete un div
 * envolvente que corta la cadena flex que hace que el formulario llegue al pie
 * y la barra de guardar se pegue ahí.
 */
export const CollectionFormPage = ({editMode = false}: Props) => {
    const {id = ''} = useParams<{id: string}>();
    const [collection, isLoading] = useCollection(id);
    const [saveCollection] = useSaveCollection();
    const [updateCollection] = useUpdateCollection();

    const handleSubmit = async (values: any) => {
        if (editMode) await updateCollection(values);
        else await saveCollection(values);
    };

    const loading = editMode && isLoading;

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'} className={styles.headerRow}>
                    <PageHeaderTitle title={editMode ? 'Editar colección' : 'Nueva colección'}
                                     subtitle={editMode
                                         ? collection?.name
                                         : 'Elegí qué pokémon va a incluir y cómo se agrupan'}/>
                </PageHeaderRow>
            </PageHeaderBar>

            {loading ? (
                <div className={styles.body}><CollectionFormSkeleton/></div>
            ) : (
                <CollectionForm collection={editMode ? collection : undefined}
                                editMode={editMode}
                                onSubmit={handleSubmit}/>
            )}
        </PageContainer>
    );
};
