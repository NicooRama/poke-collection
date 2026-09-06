
import { useParams } from "react-router-dom";
import { useEvolutionConditions, useSelectedPokedex } from "./pokedex.hooks";
import {Text, Switch} from "@consus/react-ui";
import {Container} from "../lib/@consus/react-ui/legacy";
import { PokedexEntryCard } from './components/PokedexEntryCard/PokedexEntryCard';
import { PokemonEntry } from './pokedex.interface';
import { useEffect, useState } from 'react';
import { Input, Button } from "@consus/react-ui";
import {GridContainer} from "../lib/@consus/react-ui/legacy";
import { NotifierService } from '../shared/notifier.service';
import {ComponentPropsWithoutRef} from 'react';
import {cx} from '../shared/styles/cx';
import styles from './PokedexDetailsPage.module.css';

export const Pokemons = ({className, ...props}: ComponentPropsWithoutRef<'div'>) => (
    <div {...props} className={cx(styles.pokemons, className)}/>
);export const PokedexDetailsPage = () => {
    const {id = ''} = useParams<{id: string }>();
    const [pokedex] = useSelectedPokedex(id);
    const [filteredEntries, setFilteredEntries] = useState<PokemonEntry[]>([]);
    const [search, setSearch] = useState<string>('');
    const [evolutionConditions] = useEvolutionConditions(id);
    const [variant, setVariant] = useState<'normal' | 'shiny'>('normal');

    useEffect(() => {
        if (pokedex?.entries) {
            setFilteredEntries(pokedex.entries);
        }
    }, [pokedex?.entries]);

    useEffect(() => {
        if (search) {
            const entriesWithName = pokedex?.entries.filter((entry) => entry.name.toLowerCase().includes(search.toLowerCase()));
            const evolutionChainIds = entriesWithName?.map((entry) => entry.evolutionChainId);
            const names = entriesWithName?.map((entry) => entry.name);
            const filtered = pokedex?.entries.filter((entry) => evolutionChainIds?.includes(entry.evolutionChainId) || names?.includes(entry.name));
            setFilteredEntries(filtered);
        }
        else {
            setFilteredEntries(pokedex?.entries || []);
        }
    }, [search]);

    if (!pokedex) return <div></div>;

    const findEvolutionCondition = (pokemon: PokemonEntry) => {
        return evolutionConditions.get(pokemon.id);
    }

    const onCopyPokemons = () => {
        const pokemons = filteredEntries.map((pokemon) => pokemon.name);
        navigator.clipboard.writeText(pokemons.join('|'));
        NotifierService.showSuccess('Pokemones copiados al portapapeles');
    }

    return (<Container>
        <div className={styles.content}>
            <Text className={styles.title} size={'lg'} weight={'semiBold'}>{pokedex.name} Pokedex ({pokedex.entries.length})</Text>
            <GridContainer columns={'auto 1fr auto'} gap='md'>
                <Switch checked={variant === 'normal'}
                        onChange={() => setVariant(variant === 'normal' ? 'shiny' : 'normal')}>
                    {variant === 'normal' ? 'Normal' : 'Shiny'}
                </Switch>
                <Input placeholder="Buscar por nombre" value={search} onChange={(e) => setSearch(e.target.value)} />
                <Button variant={'outline'} onClick={onCopyPokemons}>Copiar pokemones</Button>
            </GridContainer>
            <Pokemons>
                {
                    filteredEntries.map((pokemon) => (
                        <PokedexEntryCard key={pokemon.name} pokemon={pokemon} variant={variant} evolutionCondition={findEvolutionCondition(pokemon)} />
                    ))
                }
            </Pokemons>
        </div>
    </Container>)
};
