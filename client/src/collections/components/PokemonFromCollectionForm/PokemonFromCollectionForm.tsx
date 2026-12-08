
import {FormArray, FormArrayRow, FormContainer, FormInput, FormRadioGroup, SubmitButton} from "@consus/react-forms"
import {Form, Formik} from "formik"
import * as Yup from 'yup';
import {CollectionVariant, PokemonFromCollection} from '../../collection.interface';
import {statusToDisplay} from "../../../home/pokemon.utils";
import {Status} from '../../../groups/group.interface';
import styles from './PokemonFromCollectionForm.module.css';

const validationSchema = () => Yup.object().shape({});

export interface PokemonFromCollectionFormProps {
    pokemon: PokemonFromCollection,
    /** Las variantes de la colección (shadow, lucky…): cada una lleva su propio estado. */
    variants?: CollectionVariant[];
    onSubmit: (values: any) => Promise<void>;
    "data-testid"?: string;
}

const statusOptions: Status[] = ['pending', 'shipped', 'owned', 'perfect'];

export const PokemonFromCollectionForm = ({
                                              pokemon,
                                              variants = [],
                                              onSubmit,
                                          }: PokemonFromCollectionFormProps) => {
    const handleSubmit = async (values: any, {setSubmitting}: any) => {
        setSubmitting(true);
        try {
            await onSubmit(values);
        } catch (e) {
            setSubmitting(false);
            console.error(e);
        }
        setSubmitting(false);
    }

    return <Formik
        initialValues={{...pokemon, variants: pokemon.variants || {}}}
        validationSchema={validationSchema()}
        enableReinitialize={true}
        onSubmit={handleSubmit}
    >
        {({}) => (
            <Form>
                <FormContainer>
                    <FormRadioGroup
                        label={'Estado'}
                        name={'status'}
                        options={statusOptions}
                        render={statusToDisplay}
                    />
                    {variants.map((variant) => (
                        <FormRadioGroup
                            key={variant.type}
                            label={`Estado ${variant.name}`}
                            name={`variants.${variant.type}`}
                            options={statusOptions}
                            render={statusToDisplay}
                        />
                    ))}
                    <FormInput label={'Cantidad'} name={'quantity'} type={'number'}/>
                    <FormRadioGroup className={styles.styledFormRadioGroup} name={'quantity'} options={[1,2,3,4,5,6,7,8,9]}/>
                    <div>
                        <label>Observaciones</label>
                        <FormArray name={'observations'} onNewElement={() => ''}>
                            {FormArrayRow}
                        </FormArray>
                    </div>
                    <SubmitButton/>
                </FormContainer>
            </Form>
        )}
    </Formik>
}
