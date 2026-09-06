import React, {useEffect, useState} from 'react';
import {EmptyState, IconButton, Loader, Modal, Text, TrashButton} from '@consus/react-ui';
import {useTranslation} from 'react-i18next';
import {faCopy} from '@fortawesome/free-solid-svg-icons';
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
                            <button type={'button'}
                                    className={styles.savedText}
                                    title={filter.filter}
                                    onClick={() => {
                                        onUse?.(filter.filter);
                                        onClose();
                                    }}>
                                <Text size={'sm'} truncate={true}>{filter.filter}</Text>
                            </button>
                            <div className={styles.savedActions}>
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
