import {useParams} from 'react-router-dom';
import {
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    SkeletonInputWithLabel,
    SkeletonSquare,
} from '@consus/react-ui';
import {EventChecklistForm} from '../EventChecklistForm/EventChecklistForm';
import {useAllPokemons} from '../../../../../pokes/pokemon.hooks';
import {useEventChecklist, useSaveEventChecklist, useUpdateEventChecklist} from '../../eventChecklist.hooks';
import styles from './EventChecklistFormPage.module.css';

/**
 * Alta y edición de una lista de evento.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Tiene encabezado, y dice cuál de las dos cosas está haciendo. Antes no había
 *   ningún título: la pantalla arrancaba directamente en el primer campo.
 * · Mientras carga muestra un esqueleto. Devolvía el string `"Loading..."` como
 *   componente — texto pelado contra el fondo, sin layout.
 */
export const EventChecklistFormPage = () => {
    const {id = ''} = useParams<{id: string}>();
    const isEditing = !!id;

    const [eventChecklist, loadingChecklist] = useEventChecklist(id);
    const [saveEventChecklist] = useSaveEventChecklist();
    const [updateEventChecklist] = useUpdateEventChecklist();
    const [pokemons, loadingPokemons] = useAllPokemons();

    const handleSubmit = async (values: any) => {
        if (isEditing) await updateEventChecklist({...values, _id: id});
        else await saveEventChecklist(values);
    };

    const loading = loadingPokemons || (isEditing && loadingChecklist);

    return (
        <PageContainer rhythm={'none'} className={styles.page} data-testid={'event-checklist-form-page'}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'} className={styles.headerRow}>
                    <PageHeaderTitle title={isEditing ? 'Editar lista' : 'Nueva lista de evento'}
                                     subtitle={isEditing
                                         ? eventChecklist?.name
                                         : 'Los pokémon del evento, agrupados por dónde aparecen'}/>
                </PageHeaderRow>
            </PageHeaderBar>

            {loading ? (
                <div className={styles.body}>
                    <SkeletonInputWithLabel/>
                    <SkeletonInputWithLabel/>
                    <SkeletonSquare height={'220px !important'}/>
                </div>
            ) : (
                <EventChecklistForm pokemons={pokemons}
                                    eventChecklist={eventChecklist}
                                    editMode={isEditing}
                                    onSubmit={handleSubmit}/>
            )}
        </PageContainer>
    );
};
