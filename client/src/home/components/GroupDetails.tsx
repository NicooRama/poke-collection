/** @jsxImportSource @emotion/react */
import styled from "@emotion/styled";
import {StatusText} from "./StatusText";
import {PokemonProvidersDetails} from "./PokemonProvidersDetails";
import {Text} from '@consus/react-ui-v2';
import {displayPokemon, getStatus} from "../pokemon.utils";
import {ProvidersButton} from "./ProvidersButton";
import {Group} from "../../groups/group.interface";
import {Provider} from "../../providers/provider.interface";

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
    group: Group;
    providers: Provider[];
}

export const GroupDetails = ({
    group,
                                 providers,
                             }: Props) => {
    return (<Container>
        <Row>
            <Text size={'sm'}>Estado</Text>
            <StatusText status={getStatus(group)}/>
        </Row>
        {
            group.providers.length > 0 && <Row>
                <PokemonProvidersDetails providers={group.providers} group={group} />
            </Row>
        }
        {
            group.pokemons.map((pokemon: any) => (
                <Row>
                    <Text size={'sm'}>Buscar a {displayPokemon(pokemon)} en:</Text>
                    <ProvidersButton providers={providers} pokemon={pokemon} />
                </Row>
            ))
        }
    </Container>)
};
