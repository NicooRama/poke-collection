import {ReactNode} from 'react';
import {Button, Card, IconButton, Overline} from '@consus/react-ui';
import {faPlus, faTrash} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {FieldArray, getIn} from 'formik';
import styles from './EventChecklistFormSection.module.css';

export interface EventChecklistFormSectionProps {
    title: string;
    name: string;
    addDescription: string;
    itemGenerator: () => any;
    children: (props: {index: number}) => ReactNode;
}

/**
 * Un bloque repetible del formulario: los biomas, las raids, los huevos.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Es una `Card`. Era un div con `border: 1px solid rgb(224, 224, 224)`, un gris
 *   literal que en tema oscuro quedaba invisible.
 * · Cada item es su propia tarjeta con el botón de borrar en la esquina. Antes
 *   iban en una grilla de dos columnas con el tacho pegado a la izquierda de los
 *   campos, y se separaban entre sí con un `<Divider/>`: no se veía dónde
 *   terminaba uno y empezaba el siguiente.
 * · Agregar es un botón, no una `NewEntityCard`. Una tarjeta punteada del ancho
 *   de la sección pesa lo mismo que el contenido real que la rodea.
 * · El botón de borrar dice qué borra (`aria-label`); era un icono sin nombre.
 */
export const EventChecklistFormSection = ({
                                              title,
                                              name,
                                              addDescription,
                                              itemGenerator,
                                              children,
                                          }: EventChecklistFormSectionProps) => (
    <Card as={'section'} className={styles.section}>
        <Overline tag={'h2'}>{title}</Overline>

        <FieldArray name={name}>
            {({form, push, remove}) => {
                const items = getIn(form.values, name) ?? [];
                return (
                    <div className={styles.items}>
                        {items.map((_: any, index: number) => (
                            <div className={styles.item} key={index}>
                                <IconButton type={'button'}
                                            icon={faTrash}
                                            variant={'ghost'}
                                            intent={'danger'}
                                            mini={true}
                                            className={styles.remove}
                                            aria-label={`Quitar ${title.toLowerCase()} ${index + 1}`}
                                            onClick={() => remove(index)}/>
                                {children({index})}
                            </div>
                        ))}

                        <Button type={'button'}
                                variant={'outline'}
                                intent={'neutral'}
                                iconStart={<FontAwesomeIcon icon={faPlus}/>}
                                className={styles.add}
                                onClick={() => push(itemGenerator())}>
                            {addDescription}
                        </Button>
                    </div>
                );
            }}
        </FieldArray>
    </Card>
);
