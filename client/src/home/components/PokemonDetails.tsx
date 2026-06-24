import {Text} from "@consus/react-ui";
import styled from "styled-components";
import {Provider} from "../../providers/provider.interface";
import {StatusText} from "./StatusText";
import {PokemonProvidersDetails} from "./PokemonProvidersDetails";
import {PokemonVariantsDetails} from "./PokemonVariantsDetails";
import {ProvidersButton} from "./ProvidersButton";
import {PokemonFigure, Status, Variant} from "../../groups/group.interface";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({theme}: any) => theme.spacing.md}px;
  height: fit-content;
`

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({theme}: any) => theme.spacing.xs}px;
`

const SectionLabel = styled(Text)`
  text-transform: uppercase;
  letter-spacing: 0.04em;
`

interface Props {
    pokemon: PokemonFigure;
    providers: Provider[];
    onVariantStatusChange?: (variant: Variant, status: Status) => void;
}

export const PokemonDetails = ({pokemon, providers, onVariantStatusChange}: Props) => {
    return (<Container>
        <Section>
            <SectionLabel size={'xxs'} color={'fade'}>Estado</SectionLabel>
            <StatusText status={pokemon.status}/>
        </Section>
        {
            pokemon.variants && pokemon.variants.length > 0 &&
            <PokemonVariantsDetails variants={pokemon.variants} onStatusChange={onVariantStatusChange}/>
        }
        {
            pokemon.providers.length > 0 &&
            <Section>
                <PokemonProvidersDetails providers={pokemon.providers}/>
            </Section>
        }
        <Section>
            <SectionLabel size={'xxs'} color={'fade'}>Buscar en</SectionLabel>
            <ProvidersButton providers={providers} pokemon={pokemon}/>
        </Section>
    </Container>)
};
