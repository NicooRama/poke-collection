import {AutoGrid, Button, ChipGroup, Modal, Overline, ToggleChip} from '@consus/react-ui';
import {useNavigate} from 'react-router-dom';
import {ObservationFilter} from '../ObservationFilter/ObservationFilter';
import {GenderFilter} from '../GenderFilter/GenderFilter';
import {VariantFilter} from '../VariantFilter/VariantFilter';
import {GameFilter} from '../GameFilter/GameFilter';
import {BestPokeballFilter} from '../BestPokeballFilter/BestPokeballFilter';
import {Collection} from '../../collection.interface';
import {useRegions} from '../../../pokes/pokemon.hooks';
import {renderForm, renderRegion, SpecialForm, specialForms} from '../../../pokes/pokemon.utils';
import {useQueryParams} from '../../../core/router.hooks';
import {queryParamsObjectToString} from '../../../utils/router.utils';
import {useQueryFilters} from '../../../core/hooks/useQueryFilters';
import styles from './FiltersModal.module.css';

export interface FiltersModalProps {
    collection: Collection;
    isOpen: boolean;
    onClose: () => void;
    'data-testid'?: string;
}

/**
 * Los filtros que no entran en el encabezado: observación, género, región, forma
 * especial, si vino de Pokémon GO, juego y estado por variante.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Usa el `Modal` de la librería en vez de `react-modal` con un objeto de
 *   estilos inline. La trampa de foco, Escape y el fondo inerte los pone
 *   `<dialog>`; el ancho lo pone `size`.
 * · Región y forma eran `RadioButtonGroup` (borrado de la librería en 5.0.8, hoy
 *   sostenido por el shim de compatibilidad). Ahora son chips, que es lo mismo
 *   que usa el resto de la pantalla.
 * · Elegir una región ya no PISA el resto de los filtros. `handleRegionChange`
 *   hacía `search: \`region=${region}\``, tirando a la basura el nombre, el
 *   estado y todo lo demás que hubiera en la URL.
 * · Volver a tocar la región o la forma elegida la desmarca. Antes no había
 *   forma de sacarlas sin usar "Limpiar", que borra todo.
 */
export const FiltersModal = ({collection, isOpen, onClose, ...props}: FiltersModalProps) => {
    const navigate = useNavigate();
    /* `useQuery` devuelve `undefined` hasta que responde: sin el default, el
       `.map` de abajo se cae en el primer render. */
    const [regions = []] = useRegions();
    const queryParams = useQueryParams();
    const {region, isMega, isGigantamax, isFromGo} = queryParams;
    const {selectFilter} = useQueryFilters();

    const selectedForm = isMega ? SpecialForm.mega : isGigantamax ? SpecialForm.gmax : null;

    const apply = (updated: Record<string, unknown>) =>
        navigate({search: queryParamsObjectToString(updated)}, {replace: true});

    const handleRegionChange = (value: string) => {
        const updated: Record<string, unknown> = {...queryParams};
        if (region === value) delete updated.region;
        else updated.region = value;
        apply(updated);
    };

    const handleFormChange = (form: string) => {
        const updated: Record<string, unknown> = {...queryParams};
        delete updated.isMega;
        delete updated.isGigantamax;
        if (selectedForm !== form) {
            if (form === SpecialForm.mega) updated.isMega = 'true';
            if (form === SpecialForm.gmax) updated.isGigantamax = 'true';
        }
        apply(updated);
    };

    return (
        <Modal open={isOpen}
               onClose={onClose}
               title={'Filtros'}
               size={'lg'}
               footer={
                   <>
                       <Button variant={'ghost'} intent={'neutral'} onClick={() => apply({})}>Limpiar</Button>
                       <Button variant={'solid'} intent={'brand'} onClick={onClose}>Listo</Button>
                   </>
               }
               {...props}>
            <div className={styles.sections}>
                <section className={styles.section}>
                    <Overline tag={'h3'}>Buscar</Overline>
                    <div className={styles.row}>
                        <ObservationFilter/>
                        <GenderFilter/>
                    </div>
                </section>

                <section className={styles.section}>
                    <Overline tag={'h3'}>Formas regionales</Overline>
                    <ChipGroup label={'Formas regionales'} scrollOnMobile={true}>
                        {regions.map((item: string) => (
                            <ToggleChip key={item}
                                        label={renderRegion(item)}
                                        selected={region === item}
                                        onClick={() => handleRegionChange(item)}/>
                        ))}
                    </ChipGroup>
                </section>

                <section className={styles.section}>
                    <Overline tag={'h3'}>Mostrar solo</Overline>
                    <ChipGroup label={'Formas especiales'}>
                        {specialForms.map((form) => (
                            <ToggleChip key={form}
                                        label={renderForm(form)}
                                        selected={selectedForm === form}
                                        onClick={() => handleFormChange(form)}/>
                        ))}
                    </ChipGroup>
                </section>

                <section className={styles.section}>
                    <Overline tag={'h3'}>Pokémon GO</Overline>
                    <ChipGroup label={'Conseguido en Pokémon GO'}>
                        <ToggleChip label={'Conseguido en GO'}
                                    selected={isFromGo === 'true'}
                                    onClick={() => selectFilter('isFromGo', 'true')}/>
                        <ToggleChip label={'No conseguido en GO'}
                                    selected={isFromGo === 'false'}
                                    onClick={() => selectFilter('isFromGo', 'false')}/>
                    </ChipGroup>
                </section>

                <section className={styles.section}>
                    <Overline tag={'h3'}>Mejor pokeball</Overline>
                    <BestPokeballFilter/>
                </section>

                <section className={styles.section}>
                    <Overline tag={'h3'}>Juego</Overline>
                    <GameFilter/>
                </section>

                {collection.variants.length > 0 && (
                    <section className={styles.section}>
                        <Overline tag={'h3'}>Variantes</Overline>
                        <AutoGrid minItemWidth={275} gap={'md'}>
                            {collection.variants.map((variant) => (
                                <VariantFilter variant={variant} key={variant.type}/>
                            ))}
                        </AutoGrid>
                    </section>
                )}
            </div>
        </Modal>
    );
};
