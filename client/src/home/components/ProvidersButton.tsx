

import {Button } from "@consus/react-ui";
import styled from "styled-components";
import { Link } from "react-router-dom";
import {PokemonFigure} from "../../groups/group.interface";
import {Provider} from "../../providers/provider.interface";

const Container = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  flex-direction: row;
  
  a {
    text-decoration: none;
  }
`

interface Props {
    providers: Provider[],
    pokemon: PokemonFigure,
}

export const ProvidersButton = ({providers, pokemon}: Props) => {
    return (<Container>
        {
            providers.map((provider) => (
                <Link to={{pathname: provider.searchPage?.replace('$name$', pokemon.name) as string}}
                      target={'_blank'}>
                    <Button variant={'secondary'} onClick={() => {
                    }}>{provider.name}</Button>
                </Link>
            ))
        }
    </Container>)
};
