import React, {useEffect, useState} from 'react';
import {EmptyState, IconButton, Input, Loader, Modal, Text, TrashButton} from '@consus/react-ui';
import {useTranslation} from 'react-i18next';
import {faCheck, faCopy, faPen, faXmark} from '@fortawesome/free-solid-svg-icons';
import {toast} from 'react-toastify';
import {UserFilter} from '../../userFilter.interface';
import {UserFilterService} from '../../userFilter.service';
import {useLoggedIn} from '../../../authentication/authentication.hooks';
import styles from '../filter.module.css';

export interface SavedFiltersProps {
    isOpen: boolean;
    onClose: () => void;
    /** Cambia cuando se guarda uno nuevo, para releer la lista. */
    refreshTrigger?: number;
    /** Reemplaza el filtro que se está armando por uno guardado. */
    onUse?: (filter: string) => void;
}

/**
 * Los filtros que la persona guardó.
 *
 * Usa el `Modal` de la librería en vez de `react-modal`: la trampa de foco, el
 * Escape, el fondo inerte y el `aria-labelledby` los pone `<dialog>` por dentro,
 * y no hace falta el objeto de estilos inline que tenía la versión anterior para
 * acotarle el ancho.
 */
export const SavedFilters = ({isOpen, onClose, refreshTrigger, onUse}: SavedFiltersProps) => {
    const {t} = useTranslation();
    const isLoggedIn = useLoggedIn();
    const [filters, setFilters] = useState<UserFilter[]>([]);
    const [loading, setLoading] = useState(false);
    /** El filtro que se está renombrando, y el nombre que se va escribiendo. */
    const [editingId, setEditingId] = useState<string | undefined>(undefined);
    const [draft, setDraft] = useState('');

    useEffect(() => {
        if (!isLoggedIn) return;

        const load = async () => {
            try {
                setLoading(true);
                setFilters(await UserFilterService.all());
            } catch (e) {
                toast.error(t('go.filter.page.saved.load.error'));
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [refreshTrigger, isLoggedIn]);

    const remove = async (id: string, event: React.MouseEvent) => {
        event.stopPropagation();
        try {
            await UserFilterService.remove(id);
            setFilters((current) => current.filter((filter) => filter._id !== id));
            toast.success(t('go.filter.page.saved.delete.success'));
        } catch (e) {
            toast.error(t('go.filter.page.saved.delete.error'));
        }
    };

    const startRename = (filter: UserFilter, event: React.MouseEvent) => {
        event.stopPropagation();
        setEditingId(filter._id);
        setDraft(filter.name || '');
    };

    const rename = async (id: string) => {
        const name = draft.trim();
        try {
            await UserFilterService.rename(id, name);
            setFilters((current) => current.map((filter) => filter._id === id ? {...filter, name} : filter));
            setEditingId(undefined);
            toast.success(t('go.filter.page.saved.rename.success'));
        } catch (e) {
            toast.error(t('go.filter.page.saved.rename.error'));
        }
    };

    const copy = async (filter: string, event: React.MouseEvent) => {
        event.stopPropagation();

        if (!navigator.clipboard) {
            toast.error(t('go.filter.page.copy.error'));
            return;
        }

        try {
            await navigator.clipboard.writeText(filter);
            toast.success(t('go.filter.page.copy.success'));
        } catch (e) {
            toast.error(t('go.filter.page.copy.error'));
        }
    };

    return (
        <Modal open={isOpen} onClose={onClose} title={t('go.filter.page.saved.title')} size={'md'}>
            {loading && <Loader/>}

            {!loading && filters.length === 0 && (
                <EmptyState title={t('go.filter.page.saved.empty')}
                            description={t('go.filter.page.saved.emptyHint')}
                            variant={'dashed'}
                            headingLevel={3}/>
            )}

            {!loading && filters.length > 0 && (
                <div className={styles.savedList}>
                    {filters.map((filter) => (
                        <div className={styles.savedItem} key={filter._id}>
                            {/* Clickear el filtro lo carga en el armador: es lo que
                                se viene a hacer acá, y antes había que copiarlo a
                                mano y pegarlo en el campo.

                                Es un `<button>` de verdad y no un `Text` con
                                `onClick`: tiene que llegarle el teclado. */}
                            {editingId === filter._id ? (
                                <form className={styles.savedRename}
                                      onSubmit={(event) => {
                                          event.preventDefault();
                                          rename(filter._id);
                                      }}>
                                    <Input value={draft}
                                           onTextChange={setDraft}
                                           size={'sm'}
                                           maxLength={60}
                                           autoFocus={true}
                                           aria-label={t('go.filter.page.save.name')}
                                           placeholder={t('go.filter.page.save.namePlaceholder')}
                                           onKeyDown={(event) => {
                                               /* Escape acá cancela el renombre y no cierra el modal. */
                                               if (event.key === 'Escape') {
                                                   event.preventDefault();
                                                   event.stopPropagation();
                                                   setEditingId(undefined);
                                               }
                                           }}/>
                                    <IconButton icon={faCheck}
                                                size={'sm'}
                                                variant={'ghost'}
                                                type={'submit'}
                                                aria-label={t('go.filter.page.saved.rename.confirm')}/>
                                    <IconButton icon={faXmark}
                                                size={'sm'}
                                                variant={'ghost'}
                                                aria-label={t('go.filter.page.save.cancel')}
                                                onClick={() => setEditingId(undefined)}/>
                                </form>
                            ) : (
                                <button type={'button'}
                                        className={styles.savedText}
                                        title={filter.filter}
                                        onClick={() => {
                                            onUse?.(filter.filter);
                                            onClose();
                                        }}>
                                    {/* Con nombre, el nombre manda y la cadena queda
                                        abajo, más chica. Sin nombre, la cadena sola. */}
                                    {filter.name && <Text size={'sm'} weight={'semiBold'} truncate={true}>{filter.name}</Text>}
                                    <Text size={filter.name ? 'xs' : 'sm'}
                                          color={filter.name ? 'muted' : undefined}
                                          truncate={true}
                                          className={styles.savedFilterString}>
                                        {filter.filter}
                                    </Text>
                                </button>
                            )}
                            <div className={styles.savedActions} hidden={editingId === filter._id}>
                                <IconButton icon={faPen}
                                            size={'sm'}
                                            variant={'ghost'}
                                            aria-label={t('go.filter.page.saved.rename.action')}
                                            onClick={(event) => startRename(filter, event)}/>
                                <IconButton icon={faCopy}
                                            size={'sm'}
                                            variant={'ghost'}
                                            aria-label={t('go.filter.page.copy.action')}
                                            onClick={(event) => copy(filter.filter, event)}/>
                                <TrashButton circle={false}
                                             variant={'outline'}
                                             size={'sm'}
                                             aria-label={t('go.filter.page.saved.delete.action')}
                                             onClick={(event) => remove(filter._id, event)}/>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </Modal>
    );
};
