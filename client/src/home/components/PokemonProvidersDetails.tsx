import {Card, Collapse, Divider, fontAwesomeToIcon, Icon, mobileMediaQuery, Text} from '@consus/react-ui-v2';
import styled from '@emotion/styled';
import {faStar as StarSolid} from "@fortawesome/free-solid-svg-icons";

/** @jsxImportSource @emotion/react */
import {Provider} from "../../providers/provider.interface";
import {displayPokemon, isIn} from "../pokemon.utils";
import {Group, Pokemon} from "../pokemon.interface";

interface Props {
    providers: Provider[];
    group?: Group;
}


const OptionLink = styled.a`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

const ProviderOptions = styled.div`
  padding-top: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: grid;
  grid-template-columns: auto 80px 80px 20px;
  grid-gap: 12px;
  align-items: center;
  
  ${mobileMediaQuery} {
    display: flex;
    flex-direction: row;
    gap: 12px;
    flex-wrap: wrap;
  }
`

const ProvidersCard = styled(Card)`
  background-color: ${({theme}: any) => theme.colors.success.lightest};
    // background-color: ${({theme}: any) => theme.colors.body};
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: 12px;
`

const OptionLinkContainer = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`

const PokemonsContainer = styled.div`
  display: flex;
  gap: 12px;
  margin-left: auto;
`

const getPrice = ({price, country}: any) => {
    if (!price) return '';
    const lowerCountry = country.toLowerCase();
    if (price < 2000 && lowerCountry !== 'argentina' && lowerCountry !== 'arg') {
        return `US $${price}`
    }
    return `AR $${price}`
}

export const PokemonProvidersDetails = ({group, providers}: Props) => {
    return (<>
        <Text size={'sm'} weight={'bold'}>Proveedores</Text>
        <ProvidersCard>
            {
                providers.map((provider, index) => (
                    <>
                        <Collapse initialOpen={true} title={() => <Text size={'md'}
                                                                        color={provider.name ? 'solid' : 'fade'}>{provider.name || '(no especificado)'}</Text>}>
                            <ProviderOptions>
                                {provider.options.map((option, optionIndex) => (
                                    <>
                                        <OptionLinkContainer>
                                            <OptionLink href={option.link}>Opción {optionIndex + 1}</OptionLink>
                                            {
                                                group &&
                                                <PokemonsContainer>{group.pokemons?.map((pokemon: any) =>
                                                    <Text size={'sm'} weight={isIn(option.pokemons as any, pokemon) ? 'bold' : undefined}>{displayPokemon(pokemon)}</Text>)}
                                                </PokemonsContainer>
                                            }
                                        </OptionLinkContainer>
                                        <Text size={'md'} weight={'bold'}>{getPrice(option)}</Text>
                                        <Text size={'sm'}>{option.country}</Text>
                                        {
                                            option.favorite &&
                                            <Icon icon={fontAwesomeToIcon(StarSolid)} color={'warn.dark'}/>
                                        }
                                    </>
                                ))}
                            </ProviderOptions>
                        </Collapse>
                        {index < providers.length - 1 && <Divider/>}
                    </>
                ))
            }
        </ProvidersCard>
    </>)
};
