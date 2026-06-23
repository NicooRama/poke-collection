import {Text} from "@consus/react-ui";
import styled from "styled-components";
import {Provider} from "../../providers/provider.interface";
import {StatusText} from "./StatusText";
import {PokemonProvidersDetails} from "./PokemonProvidersDetails";
import {ProvidersButton} from "./ProvidersButton";
import {PokemonVariantsDetails} from "./PokemonVariantsDetails";
import {PokemonFigure} from "../../groups/group.interface";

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
    pokemon: PokemonFigure;
    providers: Provider[];
}

export const PokemonDetails = ({pokemon, providers}: Props) => {
    const goToProviderSite = (provider: Provider) => {
        const handle = window.open(provider.searchPage?.replace('$name$', pokemon.name), '_blank');
        handle?.blur();
        window.focus();
    }

    //FIXME: no funciona
    // const goToAllProviderSites = () => {
    //     providers.forEach((provider) => {
    //         goToProviderSite(provider)
    //     })
    // }

    return (<Container>
        <Row>
            <Text size={'sm'}>Estado</Text>
            <StatusText status={pokemon.status}/>
        </Row>
        {
            pokemon.variants && pokemon.variants.length > 0 && <Row>
                <PokemonVariantsDetails variants={pokemon.variants}/>
            </Row>
        }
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

