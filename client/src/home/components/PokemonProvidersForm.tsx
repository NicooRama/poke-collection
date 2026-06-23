import {FormCheckbox, FormCheckOptionSelector, FormInput} from "@consus/react-forms";
import {Divider, IconButton, mobileMediaQuery, PlusButton, Text, OptionSelector} from "@consus/react-ui";
import styled from "styled-components";
import {faTrashAlt} from "@fortawesome/free-regular-svg-icons";
import {FieldArray} from "formik";
import {Option} from "../pokemon.interface";
import {createOption, createProvider, displayPokemon} from "../pokemon.utils";
import {Provider} from "../../providers/provider.interface";



const ProviderNameOptionSelector = styled(OptionSelector)`
    flex-wrap: wrap;
`

const ControlLabelContainer = styled.div`
  display: flex;
  align-items: center;
  gap: ${({theme}: any) => theme.spacing.xs}px;
  margin-bottom: ${({theme}: any) => theme.spacing.xxs}px;
`

const ControlLabelTrashButton = styled(IconButton as any)`
  height: fit-content;
  align-self: center;
  grid-row: 1/3;
  grid-column: 2;

  &.mini {
    padding: 4px 4.75px
  }
`

const ControlLabel = ({label, onRemove}: any) => (
    <ControlLabelContainer>
        <label>{label}</label>
        <ControlLabelTrashButton icon={faTrashAlt}
                                 color={'error.normal'}
                                 circle
                                 mini
                                 variant={'secondary'}
                                 type={'button'}
                                 onClick={onRemove}/>
    </ControlLabelContainer>
)

const ProviderContainer = styled.div`
  display: grid;
  grid-gap: 8px;
  background-color: ${({theme}: any) => theme.colors.body};
  border: 1px solid ${({theme}: any) => theme.colors.border};
  border-radius: 4px;
  padding: 8px;
`

const StyledDivider = styled(Divider)`
`

const OptionInputs = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  grid-gap: 8px;
  align-items: center;

  ${mobileMediaQuery} {
    grid-template-columns: 1fr;
  }
`

const OptionsContainer = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`

const OptionContainer = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
  padding: 4px 8px;
  padding-top: 0;
`

const ProvidersContainer = styled.div`
  display: flex;
  gap: 12px;
  flex-direction: column;
`

const StyledPlusButton = styled(PlusButton)`
  &.with-children {
    width: fit-content
  }
`

const LinkAndPokemonsContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  grid-gap: 8px;
  align-items: flex-end;

  ${mobileMediaQuery} {
    grid-template-columns: 1fr;
  }
`

const NameContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  grid-gap: 8px;
  align-items: flex-end;

  ${mobileMediaQuery} {
    grid-template-columns: 1fr;
  }
`

interface Props {
    pokemonOptions?: any[];
    providers: Provider[];
}

export const PokemonProvidersForm = ({
                                         pokemonOptions,
                                         providers
                                     }: Props) => {
    return (<div>
        <Text size={'xxs'} className={'title'} color={'fade'} style={{marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block'}}>Proveedores</Text>
        <FieldArray name={'providers'}>
            {
                ({form, push: pushProvider, remove: removeProvider}: any) => (
                    <ProvidersContainer>
                        {form.values.providers && form.values.providers.map(
                            (_: Provider, providerIndex: number) => (
                                <ProviderContainer>
                                    <NameContainer>
                                        <FormInput label={<ControlLabel label={'Nombre'}
                                                                        onRemove={() => removeProvider(providerIndex)}/>}
                                                   name={`providers.${providerIndex}.name`}/>
                                        <ProviderNameOptionSelector options={providers} render={'name'} onChange={(provider: Provider) => {
                                            if(!provider) {
                                                form.setFieldValue(`providers.${providerIndex}.name`, '');
                                            }else{
                                                form.setFieldValue(`providers.${providerIndex}.name`, provider.name);
                                            }
                                        }} />
                                    </NameContainer>
                                    <FieldArray name={`providers.${providerIndex}.options`}>
                                        {
                                            ({push: pushOption, remove: removeOption}) => (
                                                <OptionsContainer>
                                                    <Text size={'sm'}>Opciones</Text>
                                                    <StyledDivider/>
                                                    {
                                                        form.values.providers[providerIndex].options && form.values.providers[providerIndex].options.map((_: Option, optionIndex: number) => (
                                                            <OptionContainer>
                                                                {optionIndex !== 0 &&
                                                                <StyledDivider/>}
                                                                <LinkAndPokemonsContainer>
                                                                    <FormInput
                                                                        label={<ControlLabel
                                                                            label={'Link*'}
                                                                            onRemove={() => removeOption(optionIndex)}/>}
                                                                        name={`providers.${providerIndex}.options.${optionIndex}.link`}/>
                                                                    {
                                                                        !!pokemonOptions && pokemonOptions.length > 0 &&
                                                                        <FormCheckOptionSelector
                                                                            name={`providers.${providerIndex}.options.${optionIndex}.pokemons`}
                                                                            render={displayPokemon}
                                                                            options={pokemonOptions}/>
                                                                    }
                                                                </LinkAndPokemonsContainer>
                                                                <OptionInputs>
                                                                    <FormInput
                                                                        label={'Precio'}
                                                                        name={`providers.${providerIndex}.options.${optionIndex}.price`}/>
                                                                    <FormInput
                                                                        label={'País'}
                                                                        name={`providers.${providerIndex}.options.${optionIndex}.country`}/>
                                                                    <FormCheckbox
                                                                        label={'Favorito'}
                                                                        name={`providers.${providerIndex}.options.${optionIndex}.favorite`}/>
                                                                </OptionInputs>
                                                            </OptionContainer>
                                                        ))
                                                    }
                                                    <StyledPlusButton variant={'tertiary'}
                                                                      type={'button'}
                                                                      onClick={() =>
                                                                          pushOption(createOption())
                                                                      }>
                                                        Agregar opción
                                                    </StyledPlusButton>
                                                </OptionsContainer>
                                            )
                                        }
                                    </FieldArray>
                                </ProviderContainer>
                            )
                        )}
                        <StyledPlusButton variant={'secondary'} type={'button'} onClick={() =>
                            pushProvider(createProvider())
                        }>
                            Agregar proveedor
                        </StyledPlusButton>
                    </ProvidersContainer>
                )
            }
        </FieldArray>
    </div>)
};
