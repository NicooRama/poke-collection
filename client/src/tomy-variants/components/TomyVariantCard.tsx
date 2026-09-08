import {Badge, Card, Heading, IconButton, Menu, Text} from '@consus/react-ui';
import {faEllipsis} from '@fortawesome/free-solid-svg-icons';
import {Link} from 'react-router-dom';
import {StrUtils} from '@consus/js-utils';
import {history} from '../../shared/history';
import {TomyVariant} from '../tomyVariant.interface';
import {useIsAdmin} from '../../authentication/role/role.hooks';
import styles from './TomyVariantCard.module.css';

interface Props {
    variant: TomyVariant;
    editUrl: string;
    onRemove: () => void;
}

/**
 * Una variante Tomy del catálogo.
 *
 * ─── Por qué las acciones están en un menú ───────────────────────────────────
 * Editar y borrar vivían en un panel que aparecía con el hover del mouse. En un
 * teléfono no hay hover: la única forma de llegar a ellas era no existir. Es el
 * mismo arreglo que en las tarjetas de colección, y sigue el mismo armado: el
 * título es un `<a>` estirado sobre la tarjeta, y el menú queda por encima.
 *
 * ─── Por qué NO usa `clip` ───────────────────────────────────────────────────
 * `clip` es `overflow: hidden` y el panel del `Menu` es un `position: absolute`
 * sin portal: el recorte se lo comería.
 */
export const TomyVariantCard = ({variant, editUrl, onRemove}: Props) => {
    const [isAdmin] = useIsAdmin();
    const image = (variant.images || []).find((current) => !!current);
    const label = [variant.region, variant.formType && StrUtils.firstCapitalize(variant.formType)]
        .filter(Boolean)
        .join(' · ');

    /* El pokémon es el dato con el que se busca en esta pantalla, así que va de
       encabezado; el nombre de la variante lo desambigua. */
    const title = variant.pokemonName
        ? `${variant.pokemonNumber ? `#${variant.pokemonNumber} ` : ''}${variant.pokemonName}`
        : 'Sin asignar';

    return (
        <Card as={'article'} interactive={isAdmin} className={styles.card}>
            <div className={styles.thumbSlot}>
                {image
                    ? <img className={styles.thumb} src={image} alt={variant.variantName}/>
                    : <div className={styles.emptyThumb} aria-hidden={true}/>}

                {isAdmin && (
                    <Menu label={`Acciones de ${variant.variantName}`}
                          align={'end'}
                          className={styles.menu}
                          items={[
                              {id: 'edit', label: 'Editar', onSelect: () => history.push(editUrl)},
                              {id: 'remove', label: 'Eliminar', onSelect: onRemove, destructive: true},
                          ]}
                          trigger={(triggerProps) => (
                              <IconButton {...triggerProps}
                                          icon={faEllipsis}
                                          variant={'ghost'}
                                          intent={'neutral'}
                                          mini={true}
                                          circle={true}
                                          className={styles.menuButton}
                                          aria-label={`Acciones de ${variant.variantName}`}/>
                          )}/>
                )}
            </div>

            <div className={styles.info}>
                <Heading level={3} size={'sm'} lines={1}
                         className={variant.pokemonName ? undefined : styles.unassigned}>
                    {isAdmin
                        ? <Link className={styles.link} to={editUrl}>{title}</Link>
                        : title}
                </Heading>
                <Text size={'sm'} color={'muted'} lines={2}>{variant.variantName}</Text>
                {!!label && <Badge intent={'neutral'} variant={'soft'} size={'xs'} shape={'rounded'}>{label}</Badge>}
            </div>
        </Card>
    );
};
