/** @jsxImportSource @emotion/react */

import {Button, Card, Collapse, Divider, fontAwesomeToIcon, Icon, mobileMediaQuery, Text} from "@consus/react-ui-v2";
import styled from "@emotion/styled";
import {Link} from "react-router-dom";
import {Provider} from "../../providers/provider.interface";
import {Pokemon} from "../pokemon.interface";
import {faStar as StarSolid} from "@fortawesome/free-solid-svg-icons";
import {StatusText} from "./StatusText";
import {PokemonProvidersDetails} from "./PokemonProvidersDetails";
import {ProvidersButton} from "./ProvidersButton";

const Container = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: 12px;
  height: fit-content;
`

const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: 8px;
  align-items: center;
`


interface Props {
    pokemon: Pokemon;
    providers: Provider[];
}

export const PokemonDetails = ({pokemon, providers}: Props) => {
    const goToProviderSite = (provider: Provider) => {
        const handle = window.open(provider.searchPage?.replace('$name$', pokemon.name), '_blank');
        handle?.blur();
        window.focus();
    }

    //FIXME: no funciona
    const goToAllProviderSites = () => {
        providers.forEach((provider) => {
            goToProviderSite(provider)
        })
    }

    return (<Container>
        <Row>
            <Text size={'sm'}>Estado</Text>
            <StatusText status={pokemon.status}/>
        </Row>
        {
            pokemon.providers.length > 0 && <Row>
                <PokemonProvidersDetails providers={pokemon.providers} />
            </Row>
        }
        <Row>
            <Text size={'sm'}>Buscar en</Text>
            <ProvidersButton providers={providers} pokemon={pokemon} />
        </Row>
    </Container>)
};

