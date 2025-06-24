
import styled from 'styled-components';
import { useParams } from "react-router-dom";
import { useEvolutionConditions, useSelectedPokedex } from "./pokedex.hooks";
import { Container, Text, Switch } from "@consus/react-ui";
import { PokedexEntryCard } from './components/PokedexEntryCard/PokedexEntryCard';
import { StatusText } from '../home/components/StatusText';
import { PokemonEntry } from './pokedex.interface';
import { useEffect, useState } from 'react';
import { Input, GridContainer, Button } from '@consus/react-ui';
import { NotifierService } from '../shared/notifier.service';

const Content = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
`

export const Pokemons = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(115px, 1fr));
  gap: 16px;
`

const Title = styled(Text)`
    text-transform: capitalize;
`

export const PokedexDetailsPage = () => {
    const { id } = useParams<{ id: string }>();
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
        <Content>
            <Title size={'lg'} weight={'semiBold'}>{pokedex.name} Pokedex ({pokedex.entries.length})</Title>
            <GridContainer columns={'auto 1fr auto'} gap='sm'>
                <Switch checked={variant === 'normal'} onChange={() => setVariant(variant === 'normal' ? 'shiny' : 'normal')} checkedText={'Normal'} unCheckedText={'Shiny'} width={100}/>
                <Input placeholder="Buscar por nombre" value={search} onChange={(e) => setSearch(e.target.value)} />
                <Button variant='secondary' onClick={onCopyPokemons}>Copiar pokemones</Button>
            </GridContainer>
            <Pokemons>
                {
                    filteredEntries.map((pokemon) => (
                        <PokedexEntryCard key={pokemon.name} pokemon={pokemon} variant={variant} evolutionCondition={findEvolutionCondition(pokemon)} />
                    ))
                }
            </Pokemons>
        </Content>
    </Container>)
};
