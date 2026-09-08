import {useState} from 'react';
import {
    Button,
    Card,
    EmptyState,
    IconButton,
    LinkButton,
    Overline,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    StickyActionBar,
    Text,
} from '@consus/react-ui';
import {faTrash} from '@fortawesome/free-solid-svg-icons';
import {Pokemon} from '../../collections/collection.interface';
import {useAllPokemons} from '../../pokes/pokemon.hooks';
import {PokemonsTypehead} from '../../core/components/PokemonsTypehead/PokemonsTypehead';
import {PokemonImage} from '../../pokes/components/PokemonImage/PokemonImage';
import {displayPokemon} from '../../home/pokemon.utils';
import {NotifierService} from '../../shared/notifier.service';
import {history} from '../../shared/history';
import styles from './GoPokemonBulkFormPage.module.css';

export interface GoPokemonBulkFormPageProps<T extends {id: number; number: number; name: string}> {
    title: string;
    subtitle: string;
    /** A dónde vuelven "Cancelar" y el guardado exitoso. */
    backTo: string;
    /** Convierte un pokémon del catálogo en la entidad que se guarda. */
    toEntity: (pokemon: Pokemon) => T;
    /** Guarda uno. La pantalla se encarga de recorrer la lista. */
    onSave: (entity: T) => Promise<unknown>;
    successMessage: string;
    errorMessage: string;
}

/**
 * Alta masiva de pokémon de dynamax o de sombra: se buscan de a uno y se
 * guardan todos juntos.
 *
 * ─── Por qué una sola pantalla para las dos ──────────────────────────────────
 * `DynamaxPokemonFormPage` y `ShadowPokemonFormPage` eran el mismo archivo con
 * dos nombres. La única diferencia real es qué objeto se arma con el pokémon
 * elegido, y eso entra como una función.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Tiene encabezado y "Cancelar", que no existía.
 * · Guardar vive en una `StickyActionBar` y dice cuántos va a guardar. Estaba al
 *   fondo de una lista que puede tener cincuenta filas.
 * · La lista de elegidos es una tabla de verdad y no una grilla de cuatro
 *   columnas de `React.Fragment`s sueltos, donde cada celda era un hijo directo
 *   de la grilla y no había fila que agrupara al pokémon con su botón de borrar.
 * · Elegir uno repetido avisa. Antes se ignoraba en silencio: la pantalla no
 *   hacía nada y parecía que el buscador estaba roto.
 * · Hay estado vacío mientras no se eligió ninguno.
 */
export const GoPokemonBulkFormPage = <T extends {id: number; number: number; name: string}>({
                                                                                               title,
                                                                                               subtitle,
                                                                                               backTo,
                                                                                               toEntity,
                                                                                               onSave,
                                                                                               successMessage,
                                                                                               errorMessage,
                                                                                           }: GoPokemonBulkFormPageProps<T>) => {
    const [pokemons] = useAllPokemons();
    const [chosen, setChosen] = useState<T[]>([]);
    const [saving, setSaving] = useState(false);

    const spriteOf = (id: number) =>
        (pokemons as Pokemon[]).find((pokemon) => pokemon.id === id)?.image?.normal;

    const handleSelect = (pokemon: Pokemon) => {
        if (chosen.some((entity) => entity.id === pokemon.id)) {
            NotifierService.showError(`${displayPokemon(pokemon)} ya está en la lista`);
            return;
        }
        setChosen([...chosen, toEntity(pokemon)]);
    };

    const handleSubmit = async () => {
        setSaving(true);
        try {
            await Promise.all(chosen.map(onSave));
            NotifierService.showSuccess(successMessage);
            history.push(backTo);
        } catch (e) {
            console.error(e);
            NotifierService.showError(errorMessage);
        }
        setSaving(false);
    };

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'} className={styles.headerRow}>
                    <PageHeaderTitle title={title} subtitle={subtitle}/>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                <Card as={'section'} className={styles.section}>
                    <div className={styles.sectionHead}>
                        <Overline tag={'h2'}>Buscar</Overline>
                        <Text size={'xs'} color={'muted'}>Se van sumando a la lista de abajo.</Text>
                    </div>
                    <PokemonsTypehead pokemons={pokemons}
                                      label={''}
                                      placeholder={'Escribí un nombre o un número…'}
                                      onSelectPokemon={handleSelect}/>
                </Card>

                <Card as={'section'} className={styles.section}>
                    <Overline tag={'h2'}>Para guardar ({chosen.length})</Overline>

                    {chosen.length === 0 ? (
                        <EmptyState title={'Todavía no elegiste ninguno'}
                                    description={'Buscá arriba para empezar a armar la lista.'}
                                    variant={'dashed'}
                                    headingLevel={3}
                                    minHeight={160}/>
                    ) : (
                        <ul className={styles.rows}>
                            {chosen.map((entity, index) => (
                                <li className={styles.row} key={`${entity.id}-${index}`}>
                                    <Text size={'sm'} color={'muted'} className={styles.number}>#{entity.number}</Text>
                                    <PokemonImage size={48} src={spriteOf(entity.id)} alt={''}/>
                                    <Text size={'sm'} className={styles.name}>{displayPokemon(entity)}</Text>
                                    <IconButton type={'button'}
                                                icon={faTrash}
                                                variant={'ghost'}
                                                intent={'danger'}
                                                mini={true}
                                                aria-label={`Quitar ${displayPokemon(entity)} de la lista`}
                                                onClick={() => setChosen(chosen.filter((_, i) => i !== index))}/>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>

            <StickyActionBar>
                <div className={styles.actions}>
                    <LinkButton to={backTo} variant={'ghost'} intent={'neutral'}>Cancelar</LinkButton>
                    <Button type={'button'}
                            intent={'brand'}
                            loading={saving}
                            disabled={chosen.length === 0}
                            onClick={handleSubmit}>
                        {chosen.length === 0 ? 'Guardar' : `Guardar ${chosen.length}`}
                    </Button>
                </div>
            </StickyActionBar>
        </PageContainer>
    );
};
