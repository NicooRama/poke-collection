import {FormInput, FormInputImage, FormRadioGroup} from "@consus/react-forms";
import {Divider, IconButton, mobileMediaQuery, PlusButton, Text} from "@consus/react-ui";
import styled from "styled-components";
import {faTrashAlt} from "@fortawesome/free-regular-svg-icons";
import {FieldArray} from "formik";
import {createVariant, createVariantImage, statusToDisplay} from "../pokemon.utils";
import {Variant} from "../../groups/group.interface";

const ControlLabelContainer = styled.div`
  display: flex;
  align-items: center;
  gap: ${({theme}: any) => theme.spacing.xs}px;
  margin-bottom: ${({theme}: any) => theme.spacing.xxs}px;
`

const ControlLabelTrashButton = styled(IconButton as any)`
  height: fit-content;
  align-self: center;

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

const VariantContainer = styled.div`
  display: grid;
  grid-gap: 8px;
  background-color: ${({theme}: any) => theme.colors.body};
  border: 1px solid ${({theme}: any) => theme.colors.border};
  border-radius: 4px;
  padding: 8px;
`

const VariantsContainer = styled.div`
  display: flex;
  gap: 12px;
  flex-direction: column;
`

const NameAndCodeContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-gap: 8px;
  align-items: flex-end;

  ${mobileMediaQuery} {
    grid-template-columns: 1fr;
  }
`

const ImagesContainer = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`

const ImageItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({theme}: any) => theme.spacing.xxs}px;
`

const StyledPlusButton = styled(PlusButton)`
  &.with-children {
    width: fit-content
  }
`

const SectionLabel = styled(Text)`
  text-transform: uppercase;
  letter-spacing: 0.04em;
  margin-bottom: ${({theme}: any) => theme.spacing.xs}px;
  display: block;
`

export const PokemonVariantsForm = () => {
    return (<div>
        <SectionLabel size={'xxs'} color={'fade'}>Variantes</SectionLabel>
        <FieldArray name={'variants'}>
            {
                ({form, push: pushVariant, remove: removeVariant}: any) => (
                    <VariantsContainer>
                        {form.values.variants && form.values.variants.map(
                            (_: Variant, variantIndex: number) => (
                                <VariantContainer key={variantIndex}>
                                    <NameAndCodeContainer>
                                        <FormInput label={<ControlLabel label={'Nombre'}
                                                                        onRemove={() => removeVariant(variantIndex)}/>}
                                                   name={`variants.${variantIndex}.name`}/>
                                        <FormInput label={'Código'}
                                                   name={`variants.${variantIndex}.code`}/>
                                    </NameAndCodeContainer>
                                    <FormRadioGroup
                                        label={'Estado'}
                                        name={`variants.${variantIndex}.status`}
                                        options={['pending', 'shipped', 'owned']}
                                        render={statusToDisplay}
                                    />
                                    <FieldArray name={`variants.${variantIndex}.images`}>
                                        {
                                            ({push: pushImage, remove: removeImage}) => (
                                                <ImagesContainer>
                                                    <Text size={'sm'}>Imágenes</Text>
                                                    <Divider/>
                                                    {
                                                        form.values.variants[variantIndex].images && form.values.variants[variantIndex].images.map((_: any, imageIndex: number) => (
                                                            <ImageItem key={imageIndex}>
                                                                <ControlLabel label={`Imagen ${imageIndex + 1}`}
                                                                              onRemove={() => removeImage(imageIndex)}/>
                                                                <FormInputImage input={{
                                                                    name: `variants.${variantIndex}.images.${imageIndex}.url`,
                                                                    label: 'URL',
                                                                }}
                                                                                file={{
                                                                                    name: `variants.${variantIndex}.images.${imageIndex}.file`,
                                                                                    label: 'Subir archivo',
                                                                                }}/>
                                                            </ImageItem>
                                                        ))
                                                    }
                                                    <StyledPlusButton variant={'tertiary'}
                                                                      type={'button'}
                                                                      onClick={() => pushImage(createVariantImage())}>
                                                        Agregar imagen
                                                    </StyledPlusButton>
                                                </ImagesContainer>
                                            )
                                        }
                                    </FieldArray>
                                </VariantContainer>
                            )
                        )}
                        <StyledPlusButton variant={'secondary'} type={'button'} onClick={() =>
                            pushVariant(createVariant())
                        }>
                            Agregar variante
                        </StyledPlusButton>
                    </VariantsContainer>
                )
            }
        </FieldArray>
    </div>)
};
