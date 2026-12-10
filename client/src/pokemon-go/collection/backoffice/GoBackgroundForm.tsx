import {FormEvent, useEffect, useMemo, useState} from 'react';
import {Button, Checkbox, Drawer, IconButton, Input, LabeledControl, SearchField, SegmentedControl, Switch, Text} from '@consus/react-ui';
import {faXmark} from '@fortawesome/free-solid-svg-icons';
import {GoBackground, GoBackgroundInput, GoPokemon} from '../goCollection.interface';
import {backgroundStyle} from '../goCollection.slots';
import styles from './GoBackgroundForm.module.css';

interface Props {
    open: boolean;
    /** El fondo a editar; sin él, uno nuevo. */
    background?: GoBackground;
    /** Pokémon del catálogo GO (sin las hembras: comparten fondo con el macho). */
    pokemons: GoPokemon[];
    saving: boolean;
    onClose: () => void;
    onSubmit: (input: GoBackgroundInput) => void;
}

const MAX_RESULTS = 8;

const normalize = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const readAsDataUrl = (file: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
});

const empty = (): GoBackgroundInput => ({name: '', kind: 'special', location: '', period: '', source: '', image: '', eligible: [], active: true});

const toInput = (background?: GoBackground): GoBackgroundInput => background ? {
    name: background.name,
    kind: background.kind,
    location: background.location || '',
    period: background.period || '',
    source: background.source || '',
    image: background.image || '',
    eligible: background.eligible.map(item => ({pokemonKey: item.pokemonKey, shiny: item.shiny})),
    active: background.active !== false,
} : empty();

/**
 * Alta y edición de un fondo que Bulbapedia todavía no lista.
 *
 * Los pokémon se eligen del catálogo GO: buscando por nombre o pegando números
 * de pokédex separados por coma (la misma cadena que copia la colección), que
 * agrega la forma base de cada uno.
 */
export const GoBackgroundForm = ({open, background, pokemons, saving, onClose, onSubmit}: Props) => {
    const [values, setValues] = useState<GoBackgroundInput>(empty);
    const [search, setSearch] = useState('');
    const [dexList, setDexList] = useState('');
    const [error, setError] = useState<string | undefined>(undefined);

    useEffect(() => {
        if (!open) return;
        setValues(toInput(background));
        setSearch('');
        setDexList('');
        setError(undefined);
    }, [open, background]);

    const byKey = useMemo(() => new Map(pokemons.map(pokemon => [pokemon.key, pokemon])), [pokemons]);
    const selected = new Set(values.eligible.map(item => item.pokemonKey));

    const results = useMemo(() => {
        const query = normalize(search.trim());
        if (!query) return [];
        return pokemons
            .filter(pokemon => !selected.has(pokemon.key))
            .filter(pokemon => normalize(`${pokemon.name} ${pokemon.nameEs || ''}`).includes(query) || String(pokemon.dexNr) === query)
            .slice(0, MAX_RESULTS);
    }, [search, pokemons, values.eligible]);

    const set = <K extends keyof GoBackgroundInput>(field: K, value: GoBackgroundInput[K]) =>
        setValues(current => ({...current, [field]: value}));

    const add = (keys: string[]) => setValues(current => {
        const existing = new Set(current.eligible.map(item => item.pokemonKey));
        const added = keys.filter(key => !existing.has(key)).map(pokemonKey => ({pokemonKey, shiny: false}));
        return {...current, eligible: [...current.eligible, ...added]};
    });

    const addDexList = () => {
        const numbers = dexList.split(/[,\s]+/).map(Number).filter(n => Number.isInteger(n) && n > 0);
        /* La primera tarjeta de cada número es la forma por defecto (el catálogo viene ordenado). */
        const keys = numbers.map(dexNr => pokemons.find(pokemon => pokemon.dexNr === dexNr)?.key).filter(Boolean) as string[];
        const missing = numbers.length - keys.length;
        add(keys);
        setDexList('');
        setError(missing ? `${missing} número(s) no están en el catálogo GO` : undefined);
    };

    const setShiny = (pokemonKey: string, shiny: boolean) => set('eligible', values.eligible.map(item => item.pokemonKey === pokemonKey ? {...item, shiny} : item));
    const removePokemon = (pokemonKey: string) => set('eligible', values.eligible.filter(item => item.pokemonKey !== pokemonKey));

    const pickFile = async (file?: File) => {
        if (!file) return;
        if (file.size > 3.5 * 1024 * 1024) {
            setError('La imagen pesa más de 3,5 MB');
            return;
        }
        set('image', await readAsDataUrl(file));
    };

    const submit = (event?: FormEvent) => {
        event?.preventDefault();
        if (!values.name.trim()) return setError('Falta el nombre');
        if (!values.image) return setError('Falta la imagen');
        if (!values.eligible.length) return setError('Agregá al menos un pokémon');
        setError(undefined);
        onSubmit({...values, name: values.name.trim()});
    };

    const allShiny = values.eligible.length > 0 && values.eligible.every(item => item.shiny);

    return (
        <Drawer open={open}
                onClose={onClose}
                width={560}
                closeOnBackdrop={false}
                title={background ? `Editar ${background.name}` : 'Nuevo fondo'}
                footer={
                    <div className={styles.footer}>
                        {error && <Text size={'sm'} intent={'danger'}>{error}</Text>}
                        <Button variant={'ghost'} intent={'neutral'} onClick={onClose}>Cancelar</Button>
                        <Button variant={'solid'} intent={'brand'} loading={saving} onClick={() => submit()}>Guardar</Button>
                    </div>
                }>
            <form className={styles.form} onSubmit={submit}>
                <Input label={'Nombre'} value={values.name} onTextChange={value => set('name', value)} maxLength={120} required={true}/>

                <LabeledControl label={'Tipo'}>
                    <SegmentedControl label={'Tipo'}
                                      size={'sm'}
                                      value={values.kind}
                                      onChange={value => set('kind', value)}
                                      options={[{value: 'special', label: 'Especial'}, {value: 'location', label: 'De lugar'}]}/>
                </LabeledControl>

                <div className={styles.row}>
                    <Input label={'Lugar (opcional)'} value={values.location} onTextChange={value => set('location', value)} maxLength={120}/>
                    <Input label={'Período (opcional)'} value={values.period} onTextChange={value => set('period', value)} maxLength={120}/>
                </div>
                <Input label={'Origen (opcional)'}
                       helperText={'Evento, investigación, incursión…'}
                       value={values.source}
                       onTextChange={value => set('source', value)}
                       maxLength={200}/>

                <div className={styles.imageField}>
                    <Text size={'sm'} weight={'semiBold'}>Imagen</Text>
                    {values.image && <div className={styles.preview} style={backgroundStyle({image: values.image}, 16 / 9)}/>}
                    <div className={styles.row}>
                        <input type={'file'} accept={'image/*'} onChange={event => pickFile(event.target.files?.[0])}/>
                    </div>
                    <Input label={'…o URL de la imagen'}
                           value={values.image.startsWith('data:') ? '' : values.image}
                           placeholder={values.image.startsWith('data:') ? 'Archivo elegido' : 'https://…'}
                           onTextChange={value => set('image', value.trim())}/>
                    <Text size={'xs'} color={'muted'}>Al guardar se copia al storage, igual que los de Bulbapedia.</Text>
                </div>

                <Switch checked={values.active} onChange={checked => set('active', checked)}>
                    Visible en la colección
                </Switch>

                <div className={styles.pokemonSection}>
                    <div className={styles.pokemonHeader}>
                        <Text size={'sm'} weight={'semiBold'}>Pokémon ({values.eligible.length})</Text>
                        {values.eligible.length > 0 && (
                            <Checkbox checked={allShiny} onChange={checked => set('eligible', values.eligible.map(item => ({...item, shiny: checked})))}>
                                Todos shiny
                            </Checkbox>
                        )}
                    </div>
                    <Text size={'xs'} color={'muted'}>
                        Macho y hembra comparten fondo: alcanza con agregar la especie.
                    </Text>

                    <SearchField value={search} onChange={setSearch} placeholder={'Buscar pokémon por nombre o número…'}/>
                    {results.length > 0 && (
                        <ul className={styles.results}>
                            {results.map(pokemon => (
                                <li key={pokemon.key}>
                                    <button type={'button'} className={styles.result} onClick={() => add([pokemon.key])}>
                                        {pokemon.image && <img src={pokemon.image} alt={''} loading={'lazy'}/>}
                                        <span>#{pokemon.dexNr} {pokemon.name}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}

                    <div className={styles.dexRow}>
                        <Input label={'Agregar por números de pokédex'}
                               placeholder={'25,26,172'}
                               value={dexList}
                               onTextChange={setDexList}
                               onKeyDown={event => {
                                   if (event.key === 'Enter') {
                                       event.preventDefault();
                                       addDexList();
                                   }
                               }}/>
                        <Button variant={'outline'} size={'sm'} onClick={addDexList} disabled={!dexList.trim()}>Agregar</Button>
                    </div>

                    <ul className={styles.selected}>
                        {values.eligible.map(item => {
                            const pokemon = byKey.get(item.pokemonKey);
                            return (
                                <li key={item.pokemonKey} className={styles.selectedItem}>
                                    {pokemon?.image && <img src={item.shiny && pokemon.shinyImage ? pokemon.shinyImage : pokemon.image} alt={''} loading={'lazy'}/>}
                                    <span className={styles.selectedName}>
                                        {pokemon ? `#${pokemon.dexNr} ${pokemon.name}` : item.pokemonKey}
                                    </span>
                                    <Checkbox checked={item.shiny} onChange={checked => setShiny(item.pokemonKey, checked)}>Shiny</Checkbox>
                                    <IconButton icon={faXmark}
                                                size={'sm'}
                                                variant={'ghost'}
                                                aria-label={`Quitar ${pokemon?.name || item.pokemonKey}`}
                                                onClick={() => removePokemon(item.pokemonKey)}/>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </form>
        </Drawer>
    );
};
