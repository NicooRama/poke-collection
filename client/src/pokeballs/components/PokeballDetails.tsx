import {Button, Heading, Overline, Text} from '@consus/react-ui';
import {faPen, faTrash} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {Pokeball} from '../pokeball.interface';
import {PokeballImage} from './PokeballImage';
import styles from './PokeballDetails.module.css';

interface Props {
    pokeball: Pokeball;
    onEditClick: () => void;
    onRemoveClick: () => void;
}

/**
 * El detalle de una pokeball.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · La imagen se ve. El campo "Imagen:" mostraba la URL como texto al lado de
 *   una miniatura de 30px — el dato que importa es cómo se ve, no dónde está
 *   guardada. La URL sigue estando, abajo y como enlace, para poder chequearla.
 * · El nombre es un `<h2>` de verdad. `HeaderTitleCard` lo pintaba grande pero
 *   sin encabezado, y traía un badge y un estado "activo" que acá no significan
 *   nada.
 * · Eliminar también está acá. Antes sólo se podía desde la fila del catálogo.
 */
export const PokeballDetails = ({pokeball, onEditClick, onRemoveClick}: Props) => (
    <div className={styles.container}>
        <div className={styles.head}>
            <PokeballImage pokeball={pokeball} size={64}/>
            <div className={styles.title}>
                <Heading level={2} size={'md'}>{pokeball.name}</Heading>
                <Text size={'sm'} color={'fade'}>{pokeball.key}</Text>
            </div>
            <div className={styles.actions}>
                <Button variant={'outline'}
                        size={'sm'}
                        onClick={onEditClick}
                        iconStart={<FontAwesomeIcon icon={faPen}/>}>
                    Editar
                </Button>
                <Button variant={'ghost'}
                        intent={'danger'}
                        size={'sm'}
                        onClick={onRemoveClick}
                        iconStart={<FontAwesomeIcon icon={faTrash}/>}>
                    Eliminar
                </Button>
            </div>
        </div>

        {/* La clave no se repite acá: ya está bajo el nombre, igual que en la
            fila del catálogo, y duplicarla no agregaba nada. */}
        <dl className={styles.fields}>
            <div className={styles.field}>
                <dt><Overline>Imagen</Overline></dt>
                <dd className={styles.value}>
                    <a className={styles.url}
                       href={pokeball.image}
                       target={'_blank'}
                       rel={'noreferrer'}>
                        {pokeball.image}
                    </a>
                </dd>
            </div>
        </dl>
    </div>
);
