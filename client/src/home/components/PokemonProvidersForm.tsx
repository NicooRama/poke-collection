import {FormCheckbox, FormCheckOptionSelector, FormInput} from "@consus/react-forms";
import {ChipGroup, Divider, IconButton, Overline, PlusButton, Text, ToggleChip} from "@consus/react-ui";
import {faTrashAlt} from "@fortawesome/free-regular-svg-icons";
import {FieldArray} from "formik";
import {Option} from "../pokemon.interface";
import {createOption, createProvider, displayPokemon} from "../pokemon.utils";
import {Provider} from "../../providers/provider.interface";
import styles from "./PokemonProvidersForm.module.css";

const ControlLabel = ({label, onRemove}: any) => (
    <div className={styles.controlLabelContainer}>
        <label>{label}</label>
        <IconButton icon={faTrashAlt}
                    className={styles.controlLabelTrash}
                    intent={'danger'}
                    circle
                    mini
                    variant={'outline'}
                    type={'button'}
                    onClick={onRemove}/>
    </div>
);

interface Props {
    pokemonOptions?: any[];
    providers: Provider[];
}

export const PokemonProvidersForm = ({
                                         pokemonOptions,
                                         providers
                                     }: Props) => {
    return (<div>
        {/* Era un `Text` con el estilo de un rótulo escrito a mano en un `style`
            inline: mayúsculas, letter-spacing y margen. `Overline` es exactamente
            eso, y además es un encabezado de verdad. */}
        <Overline tag={'h3'}>Proveedores</Overline>
        <FieldArray name={'providers'}>
            {
                ({form, push: pushProvider, remove: removeProvider}: any) => (
                    <div className={styles.providersContainer}>
                        {form.values.providers && form.values.providers.map(
                            (_: Provider, providerIndex: number) => (
                                <div className={styles.providerContainer} key={providerIndex}>
                                    <div className={styles.nameContainer}>
                                        <FormInput label={<ControlLabel label={'Nombre'}
                                                                        onRemove={() => removeProvider(providerIndex)}/>}
                                                   name={`providers.${providerIndex}.name`}/>
                                        {/* Los proveedores ya cargados, para no
                                            reescribir el nombre a mano. Volver a
                                            tocar el elegido lo deselecciona, que es
                                            lo que hacía el `OptionSelector`. */}
                                        <ChipGroup label={'Proveedores conocidos'}
                                                   className={styles.providerNameSelector}>
                                            {providers.map((provider: Provider) => {
                                                const selected =
                                                    form.values.providers[providerIndex]?.name === provider.name;
                                                return (
                                                    <ToggleChip key={provider._id ?? provider.name}
                                                                label={provider.name}
                                                                selected={selected}
                                                                onClick={() => form.setFieldValue(
                                                                    `providers.${providerIndex}.name`,
                                                                    selected ? '' : provider.name)}/>
                                                );
                                            })}
                                        </ChipGroup>
                                    </div>
                                    <FieldArray name={`providers.${providerIndex}.options`}>
                                        {
                                            ({push: pushOption, remove: removeOption}) => (
                                                <div className={styles.optionsContainer}>
                                                    <Text size={'sm'}>Opciones</Text>
                                                    <Divider/>
                                                    {
                                                        form.values.providers[providerIndex].options && form.values.providers[providerIndex].options.map((_: Option, optionIndex: number) => (
                                                            <div className={styles.optionContainer} key={optionIndex}>
                                                                {optionIndex !== 0 && <Divider/>}
                                                                <div className={styles.linkAndPokemons}>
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
                                                                </div>
                                                                <div className={styles.optionInputs}>
                                                                    <FormInput
                                                                        label={'Precio'}
                                                                        name={`providers.${providerIndex}.options.${optionIndex}.price`}/>
                                                                    <FormInput
                                                                        label={'País'}
                                                                        name={`providers.${providerIndex}.options.${optionIndex}.country`}/>
                                                                    <FormCheckbox
                                                                        label={'Favorito'}
                                                                        name={`providers.${providerIndex}.options.${optionIndex}.favorite`}/>
                                                                </div>
                                                            </div>
                                                        ))
                                                    }
                                                    <PlusButton className={styles.plusButton}
                                                                variant={'ghost'}
                                                                type={'button'}
                                                                onClick={() => pushOption(createOption())}>
                                                        Agregar opción
                                                    </PlusButton>
                                                </div>
                                            )
                                        }
                                    </FieldArray>
                                </div>
                            )
                        )}
                        <PlusButton className={styles.plusButton}
                                    variant={'outline'}
                                    type={'button'}
                                    onClick={() => pushProvider(createProvider())}>
                            Agregar proveedor
                        </PlusButton>
                    </div>
                )
            }
        </FieldArray>
    </div>)
};
