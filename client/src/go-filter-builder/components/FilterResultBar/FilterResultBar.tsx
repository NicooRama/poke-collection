import {Fragment, useEffect, useState} from 'react';
import {Button, Input, Modal, Overline, StickyActionBar, Text} from '@consus/react-ui';
import {useTranslation} from 'react-i18next';
import {faCopy, faFloppyDisk} from '@fortawesome/free-regular-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {toast} from 'react-toastify';
import {UserFilterService} from '../../userFilter.service';
import {useLoggedIn} from '../../../authentication/authentication.hooks';
import styles from '../filter.module.css';

/** Un término del filtro: un tramo generado por un filtro que está prendido. */
export interface FilterTerm {
    /** Clave del filtro en la configuración. */
    key: string;
    /** Nombre legible, para el `title` del término. */
    name: string;
    /** El tramo tal como sale en la cadena final. */
    statement: string;
    /** Índice del filtro, que es también el índice de SU conector. */
    index: number;
}

export interface FilterResultBarProps {
    filter: string;
    terms: FilterTerm[];
    connectors: string[];
    onConnectorChange: (index: number) => (connector: string) => void;
    onSaved?: () => void;
}

/**
 * El resultado de la pantalla: la cadena que se pega en la barra de búsqueda del
 * juego, con qué hacer con ella.
 *
 * ─── Por qué está abajo y no arriba ──────────────────────────────────────────
 * Antes era una barra pegada al tope con `top: 60px` — la altura de la barra
 * superior del sidebar viejo, que en la v5 de la librería ya no existe: quedaba
 * un hueco de 60px sobre el contenido. Y ocupaba el lugar más caro de la
 * pantalla para algo que se mira al final.
 *
 * Al pie, `StickyActionBar` la mantiene siempre visible sin comerse el arranque
 * de la página, y resuelve sola el ancho y el gutter dentro del layout con
 * sidebar (ver el contrato de `--consus-page-gutter`).
 *
 * ─── La cadena de conectores ─────────────────────────────────────────────────
 * El `Y`/`O` que junta un filtro con el siguiente vivía como un botón suelto
 * ENTRE cada par de secciones de la página: diecisiete botones, la mayoría
 * uniendo filtros apagados que no aportaban nada a la cadena.
 *
 * Acá aparece uno por cada par de términos que REALMENTE están en el filtro, al
 * lado del texto que arman. Se lee como la frase que es: `4*` Y `shiny`.
 */
export const FilterResultBar = ({
                                    filter,
                                    terms,
                                    connectors,
                                    onConnectorChange,
                                    onSaved,
                                }: FilterResultBarProps) => {
    const {t} = useTranslation();
    const isLoggedIn = useLoggedIn();
    const [value, setValue] = useState(filter);
    const [saving, setSaving] = useState(false);
    /** El diálogo que pide el nombre antes de guardar. */
    const [naming, setNaming] = useState(false);
    const [name, setName] = useState('');

    /* La cadena es editable a mano, pero cada cambio en los controles la pisa:
       lo que se ve tiene que ser lo que arman los filtros de arriba. */
    useEffect(() => setValue(filter), [filter]);

    const copy = async () => {
        if (!navigator.clipboard) {
            toast.error(t('go.filter.page.copy.error'));
            return;
        }

        try {
            await navigator.clipboard.writeText(value);
            toast.success(t('go.filter.page.copy.success'));
        } catch (e) {
            toast.error(t('go.filter.page.copy.error'));
        }
    };

    const startSave = () => {
        if (!value.trim()) {
            toast.error(t('go.filter.page.save.empty'));
            return;
        }

        setName('');
        setNaming(true);
    };

    const save = async () => {
        try {
            setSaving(true);
            await UserFilterService.create(value, name.trim());
            toast.success(t('go.filter.page.save.success'));
            setNaming(false);
            onSaved?.();
        } catch (e) {
            toast.error(t('go.filter.page.save.error'));
        } finally {
            setSaving(false);
        }
    };

    return (
        <StickyActionBar>
            <div className={styles.result}>
                {terms.length > 1 && (
                    <div className={styles.chain}>
                        <Overline>{t('go.filter.page.chain')}</Overline>
                        {terms.map((term, position) => (
                            <Fragment key={term.key}>
                                <span className={styles.chainTerm} title={term.name}>{term.statement}</span>
                                {position < terms.length - 1 && (
                                    <Button size={'sm'}
                                            variant={'ghost'}
                                            intent={'brand'}
                                            onClick={() => onConnectorChange(term.index)(
                                                connectors[term.index] === '&' ? ',' : '&',
                                            )}>
                                        {connectors[term.index] === '&'
                                            ? t('go.filter.connectors.and')
                                            : t('go.filter.connectors.or')}
                                    </Button>
                                )}
                            </Fragment>
                        ))}
                    </div>
                )}

                <div className={styles.resultRow}>
                    <Input className={styles.resultInput}
                           value={value}
                           onTextChange={setValue}
                           aria-label={t('go.filter.page.build')}
                           placeholder={t('go.filter.page.placeholder')}/>
                    <div className={styles.resultActions}>
                        <Button variant={'outline'}
                                onClick={copy}
                                disabled={!value}
                                iconStart={<FontAwesomeIcon icon={faCopy}/>}>
                            {t('go.filter.page.copy.action')}
                        </Button>
                        {isLoggedIn && (
                            <Button variant={'solid'}
                                    intent={'brand'}
                                    loading={saving}
                                    onClick={startSave}
                                    disabled={!value}
                                    iconStart={<FontAwesomeIcon icon={faFloppyDisk}/>}>
                                {t('go.filter.page.save.action')}
                            </Button>
                        )}
                    </div>
                </div>

                {!filter && (
                    <Text size={'xs'} color={'muted'}>{t('go.filter.page.hint')}</Text>
                )}
            </div>

            <Modal open={naming}
                   onClose={() => setNaming(false)}
                   title={t('go.filter.page.save.title')}
                   description={value}
                   size={'sm'}
                   footer={
                       <>
                           <Button variant={'ghost'} intent={'neutral'} onClick={() => setNaming(false)}>
                               {t('go.filter.page.save.cancel')}
                           </Button>
                           <Button variant={'solid'} intent={'brand'} loading={saving} onClick={save}>
                               {t('go.filter.page.save.action')}
                           </Button>
                       </>
                   }>
                {/* Un form para que Enter guarde. El nombre es opcional: sin él la
                    lista muestra la cadena, como antes. */}
                <form onSubmit={(event) => {
                    event.preventDefault();
                    save();
                }}>
                    <Input label={t('go.filter.page.save.name')}
                           value={name}
                           onTextChange={setName}
                           maxLength={60}
                           autoFocus={true}
                           placeholder={t('go.filter.page.save.namePlaceholder')}/>
                </form>
            </Modal>
        </StickyActionBar>
    );
};
