import {Button, ChipGroup, Drawer, ToggleChip} from '@consus/react-ui';
import {typeLabel} from '../../../pokemon-overview/pokemonOverview.utils';
import {countFilters, GoFilters, NO_FILTERS, RARITIES, REGIONS, TYPES} from '../goCollection.filters';
import styles from './GoFiltersDrawer.module.css';

interface GoFiltersDrawerProps {
    open: boolean;
    onClose: () => void;
    filters: GoFilters;
    onChange: (filters: GoFilters) => void;
    /** Cuántas tarjetas quedan en la grilla con estos filtros. */
    resultCount: number;
}

const toggle = <T, >(items: T[], item: T) => items.includes(item) ? items.filter(other => other !== item) : [...items, item];

const icon = (path: string) => <img src={`/poke-collection/assets/go/${path}.png`} alt={''} className={styles.icon}/>;

/** Filtros por tipo, rareza y región. Se aplican al tocarlos, sin confirmar. */
export const GoFiltersDrawer = ({open, onClose, filters, onChange, resultCount}: GoFiltersDrawerProps) => (
    <Drawer open={open}
            onClose={onClose}
            width={420}
            title={'Más filtros'}
            footer={(
                <div className={styles.footer}>
                    <Button variant={'ghost'} onClick={() => onChange(NO_FILTERS)} disabled={!countFilters(filters)}>
                        Limpiar
                    </Button>
                    <Button onClick={onClose}>
                        {resultCount === 1 ? 'Ver 1 resultado' : `Ver ${resultCount} resultados`}
                    </Button>
                </div>
            )}>
        <div className={styles.content}>
            <section className={styles.section}>
                <h3 className={styles.title}>Tipo</h3>
                <ChipGroup label={'Tipo'}>
                    {TYPES.map(type => (
                        <ToggleChip key={type}
                                    label={typeLabel(type)}
                                    leading={icon(`types/${type}`)}
                                    selected={filters.types.includes(type)}
                                    onClick={() => onChange({...filters, types: toggle(filters.types, type)})}/>
                    ))}
                </ChipGroup>
            </section>

            <section className={styles.section}>
                <h3 className={styles.title}>Rareza</h3>
                <ChipGroup label={'Rareza'}>
                    {RARITIES.map(({value, label}) => (
                        <ToggleChip key={value}
                                    label={label}
                                    leading={icon(`rare/${value}`)}
                                    selected={filters.rarity === value}
                                    onClick={() => onChange({...filters, rarity: filters.rarity === value ? undefined : value})}/>
                    ))}
                </ChipGroup>
                <p className={styles.hint}>Legendarios incluye también singulares y ultraentes.</p>
            </section>

            <section className={styles.section}>
                <h3 className={styles.title}>Región</h3>
                <ChipGroup label={'Región'}>
                    {REGIONS.map(({value, label}) => (
                        <ToggleChip key={value}
                                    label={label}
                                    selected={filters.regions.includes(value)}
                                    onClick={() => onChange({...filters, regions: toggle(filters.regions, value)})}/>
                    ))}
                </ChipGroup>
            </section>
        </div>
    </Drawer>
);
