
import { ApiPageContainer, Container, EntityDetails, SkeletonLoader } from '@consus/react-ui';
import { useParams } from "react-router-dom";
import { history } from "../shared/history";
import { PokedexCard } from "./components/PokedexCard";
import { PokedexListSkeleton } from "./components/PokedexListSkeleton";
import { usePokedexes, useSelectedPokedex } from "./pokedex.hooks";
import { Pokedex } from './pokedex.interface';
import { ListCardsContainer } from '../core/components/ListCardsContainer/ListCardsContainer';

export const PokedexPage = () => {
    const [pokedexs, loading] = usePokedexes();

    const selectPokedex = (pokedex: Pokedex) => {
        history.push(`/pokedexes/${pokedex.id}`)
    };


    return (<Container>
        <ListCardsContainer>
            <SkeletonLoader loading={loading} skeleton={<PokedexListSkeleton />}>
                {
                    pokedexs.map((pokedex) => (
                        <PokedexCard key={pokedex.id} pokedex={pokedex} onClick={selectPokedex} />
                    ))
                }
            </SkeletonLoader>
        </ListCardsContainer>
    </Container>)
};
