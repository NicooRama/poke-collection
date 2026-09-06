import {FormCheckbox, FormCheckOptionSelector, FormInput} from "@consus/react-forms";
import {Divider, IconButton, PlusButton, Text} from "@consus/react-ui";
import {OptionSelector} from "../../lib/@consus/react-ui/legacy";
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
        <Text size={'xxs'} className={'title'} color={'fade'}
              style={{marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block'}}>
            Proveedores
        </Text>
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
                                        <OptionSelector className={styles.providerNameSelector}
                                                        options={providers}
                                                        render={'name'}
                                                        onChange={(provider: Provider | null) => {
                                                            if (!provider) {
                                                                form.setFieldValue(`providers.${providerIndex}.name`, '');
                                                            } else {
                                                                form.setFieldValue(`providers.${providerIndex}.name`, provider.name);
                                                            }
                                                        }}/>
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
