/** @jsxImportSource @emotion/react */

import {Button } from "@consus/react-ui-v2";
import styled from "@emotion/styled";
import { Link } from "react-router-dom";
import {Pokemon} from "../../groups/group.interface";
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
    pokemon: Pokemon,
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
