import {Drawer} from '@consus/react-ui';
import {GoPokemon, GoSlotChange, GoStatesMap} from '../goCollection.interface';
import {displayName, GoCatalogIndex, nextStatus, slotId, slotSections, slotStatus} from '../goCollection.slots';
import {GoSlotTile} from './GoSlotTile';
import styles from './GoPokemonDrawer.module.css';

interface GoPokemonDrawerProps {
    pokemon?: GoPokemon;
    index: GoCatalogIndex;
    states: GoStatesMap;
    onClose: () => void;
    onChange: (pokemonKey: string, slot: string, status: GoSlotChange) => void;
}

/** Todas las casillas de un pokémon, por sección. Cada toque avanza el estado. */
export const GoPokemonDrawer = ({pokemon, index, states, onClose, onChange}: GoPokemonDrawerProps) => {
    const sections = pokemon ? slotSections(pokemon, index) : [];
    const all = sections.flatMap(section => section.slots);
    const total = all.length;
    const owned = all.filter(slot => slotStatus(states, slot) === 'owned').length;
    const transfer = all.filter(slot => slotStatus(states, slot) === 'transfer').length;

    return (
        <Drawer open={!!pokemon}
                onClose={onClose}
                width={560}
                title={pokemon ? `#${pokemon.dexNr} ${displayName(pokemon)}` : ''}>
            {pokemon && (
                <div className={styles.content}>
                    <p className={styles.summary}>
                        {owned} de {total} conseguidas
                        {transfer > 0 && <span className={styles.transfer}> · {transfer} en camino</span>}
                        <br/>
                        <span className={styles.hint}>Tocá una casilla para pasarla a “La tengo”, otra vez para “En camino” y otra para volver a “Me falta”.</span>
                    </p>
                    {sections.map(section => (
                        <section key={section.id} className={styles.section}>
                            <h3 className={styles.sectionTitle}>{section.title}</h3>
                            <div className={styles.grid} data-wide={section.id === 'background'}>
                                {section.slots.map(slot => (
                                    <GoSlotTile key={slotId(slot)}
                                                slot={slot}
                                                status={slotStatus(states, slot)}
                                                onToggle={() => onChange(slot.pokemonKey, slot.slot, nextStatus(slotStatus(states, slot)))}/>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            )}
        </Drawer>
    );
};
