import {Card, Collapse, TagList, Text} from '@consus/react-ui';
import {getSectionName, getUserPokemon, scheduleToString} from '../../eventChecklist.utils';
import {EventPokemon} from '../../eventChecklist.interface';
import {Pokemon} from '../../../../../collections/collection.interface';
import {UserEventPokemon} from '../../userEventChecklist.interface';
import {EventCheckPokemonCard} from '../../../components/EventCheckPokemonCard/EventCheckPokemonCard';
import styles from './EventPokemonsSection.module.css';

export interface EventPokemonsSectionProps {
    pokes: {[id: number]: Pokemon};
    userPokes: UserEventPokemon[];
    pokemonsSection: {
        schedules?: [[string, string]];
        pokemons: EventPokemon[];
    }[];
    onUpdateUserPoke: (userPoke: UserEventPokemon) => Promise<any>;
    title: string;
    type: 'biome' | 'raid' | 'egg' | 'unown' | 'common';
    loadingUserPoke: boolean;
}

/**
 * Un bloque plegable del checklist: los biomas, las raids, los huevos…
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Arranca ABIERTA. Con `initialOpen={false}` uno filtraba por estado y no
 *   pasaba nada visible: los resultados quedaban adentro de cinco acordeones
 *   cerrados y parecía que el filtro no andaba.
 * · El título dice cuántos hay. Sin eso hay que abrir cada bloque para saber si
 *   quedó algo del filtro.
 * · Las tarjetas del `map` tienen `key`. No la tenían, y React se quejaba.
 * · Si una sección se queda sin pokémon —porque el filtro se los llevó— no se
 *   dibuja. Antes quedaba una tarjeta vacía con su encabezado y nada adentro.
 */
export const EventPokemonsSection = ({
                                         pokemonsSection,
                                         title,
                                         pokes,
                                         userPokes,
                                         type,
                                         onUpdateUserPoke,
                                         loadingUserPoke,
                                     }: EventPokemonsSectionProps) => {
    const sections = (pokemonsSection ?? []).filter((section) => section?.pokemons?.length > 0);
    if (sections.length === 0) return null;

    const total = sections.reduce((count, section) => count + section.pokemons.length, 0);

    return (
        <Collapse title={`${title} (${total})`} titleProps={{size: 'lg', weight: 'regular'}} initialOpen={true}>
            <div className={styles.content}>
                {sections.map((section, index) => {
                    const sectionName = getSectionName(section as any, type);
                    const hasSchedules = !!section.schedules && section.schedules.length > 0;

                    return (
                        <Card as={'section'} key={sectionName || index} className={styles.section}>
                            {(sectionName || hasSchedules) && (
                                <div className={styles.sectionHeader}>
                                    <Text size={'sm'} weight={'semiBold'}>{sectionName}</Text>
                                    {hasSchedules && (
                                        <TagList items={section.schedules ?? []} render={scheduleToString}/>
                                    )}
                                </div>
                            )}

                            <div className={styles.pokemons}>
                                {section.pokemons.map((sectionPoke) => (
                                    <EventCheckPokemonCard key={`${sectionPoke.id}-${sectionPoke.description}`}
                                                           pokemon={pokes[sectionPoke.id as any]}
                                                           eventPokemon={sectionPoke}
                                                           userPokemon={getUserPokemon(sectionPoke, userPokes)}
                                                           onUpdateUserPoke={onUpdateUserPoke}
                                                           loading={loadingUserPoke}/>
                                ))}
                            </div>
                        </Card>
                    );
                })}
            </div>
        </Collapse>
    );
};
