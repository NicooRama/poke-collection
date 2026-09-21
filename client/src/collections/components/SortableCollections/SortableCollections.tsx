import {DragEvent, KeyboardEvent, useState} from 'react';
import {AutoGrid, IconButton, VisuallyHidden} from '@consus/react-ui';
import {faGripVertical} from '@fortawesome/free-solid-svg-icons';
import {Collection} from '../../collection.interface';
import {CollectionCard} from '../CollectionCard/CollectionCard';
import styles from './SortableCollections.module.css';

export interface SortableCollectionsProps {
    collections: Collection[];
    /** Se llama con la lista completa ya reordenada. */
    onReorder: (collections: Collection[]) => void;
    onEdit: (collection: Collection) => void;
    onRemove: (collection: Collection) => void;
}

/** Saca el elemento de `from` y lo inserta en `to`, corriendo el resto. */
const move = <T, >(items: T[], from: number, to: number): T[] => {
    if (from === to || from < 0 || to < 0 || to >= items.length) return items;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    return next;
};

/**
 * La grilla de colecciones, reordenable arrastrando.
 *
 * ─── Por qué se arrastra de una manija y no de la tarjeta entera ─────────────
 * La tarjeta ES un enlace: su título se estira sobre toda la superficie para
 * que se pueda abrir en otra pestaña. Un `<a>` ya es arrastrable de fábrica en
 * HTML —arrastrarlo arrastra la URL— así que hacer arrastrable también a la
 * tarjeta ponía las dos cosas a pelear: a veces empezabas a mover la tarjeta y a
 * veces soltabas un link en otra ventana.
 *
 * Con una manija, arrastrar y navegar son dos gestos distintos sobre dos
 * objetivos distintos. El truco es que el contenedor sólo se vuelve `draggable`
 * mientras el puntero está apoyado en la manija: así la imagen que se arrastra
 * sigue siendo la tarjeta completa y no el iconito.
 *
 * ─── Sin mouse también ───────────────────────────────────────────────────────
 * Arrastrar con HTML5 no existe para el teclado. Con la manija enfocada, las
 * flechas mueven la tarjeta un lugar para cada lado, que es la misma operación.
 */
export const SortableCollections = ({collections, onReorder, onEdit, onRemove}: SortableCollectionsProps) => {
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [overId, setOverId] = useState<string | null>(null);
    /* El contenedor no nace arrastrable: ver el comentario de arriba. */
    const [handleHeldId, setHandleHeldId] = useState<string | null>(null);

    const indexOf = (id: string) => collections.findIndex((collection) => collection._id === id);

    const reorder = (from: number, to: number) => {
        const next = move(collections, from, to);
        if (next !== collections) onReorder(next);
    };

    const handleDragStart = (event: DragEvent<HTMLDivElement>, id: string) => {
        setDraggingId(id);
        event.dataTransfer.effectAllowed = 'move';
        /* Hace falta setear algo para que Firefox arranque el arrastre. */
        event.dataTransfer.setData('text/plain', id);
    };

    const handleDragEnd = () => {
        setDraggingId(null);
        setOverId(null);
        setHandleHeldId(null);
    };

    const handleDragOver = (event: DragEvent<HTMLDivElement>, id: string) => {
        if (!draggingId || draggingId === id) return;
        /* Sin esto el navegador no considera la zona como válida y no hay drop. */
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        setOverId(id);
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>, id: string) => {
        event.preventDefault();
        if (!draggingId || draggingId === id) return handleDragEnd();
        reorder(indexOf(draggingId), indexOf(id));
        handleDragEnd();
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, id: string) => {
        const back = event.key === 'ArrowLeft' || event.key === 'ArrowUp';
        const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown';
        if (!back && !forward) return;

        event.preventDefault();
        const from = indexOf(id);
        reorder(from, from + (back ? -1 : 1));
    };

    return (
        <AutoGrid minItemWidth={260} gap={'md'}>
            {collections.map((collection, index) => (
                <div className={styles.slot}
                     key={collection._id}
                     draggable={handleHeldId === collection._id}
                     data-dragging={draggingId === collection._id || undefined}
                     data-over={overId === collection._id || undefined}
                     onDragStart={(event) => handleDragStart(event, collection._id)}
                     onDragEnd={handleDragEnd}
                     onDragOver={(event) => handleDragOver(event, collection._id)}
                     onDragLeave={() => setOverId((current) => (current === collection._id ? null : current))}
                     onDrop={(event) => handleDrop(event, collection._id)}>
                    <IconButton icon={faGripVertical}
                                variant={'ghost'}
                                intent={'neutral'}
                                mini={true}
                                className={styles.handle}
                                aria-label={`Mover ${collection.name}. Posición ${index + 1} de ${collections.length}. Usá las flechas para moverla.`}
                                onPointerDown={() => setHandleHeldId(collection._id)}
                                onPointerUp={() => setHandleHeldId(null)}
                                onKeyDown={(event) => handleKeyDown(event, collection._id)}/>

                    <CollectionCard collection={collection}
                                    onEdit={() => onEdit(collection)}
                                    onRemove={() => onRemove(collection)}/>

                    {/* El orden lo comunica la manija, pero el lector necesita saber
                        que la lista cambió cuando se mueve una tarjeta. */}
                    <VisuallyHidden>Posición {index + 1} de {collections.length}</VisuallyHidden>
                </div>
            ))}
        </AutoGrid>
    );
};
