
import {FormArray, FormArrayRow, FormContainer, FormInput, FormRadioGroup, SubmitButton} from "@consus/react-forms"
import {Form, Formik} from "formik"
import * as Yup from 'yup';
import {PokemonFromCollection} from '../../collection.interface';
import {statusToDisplay} from "../../../home/pokemon.utils";
import styles from './PokemonFromCollectionForm.module.css';

const validationSchema = () => Yup.object().shape({});

export interface PokemonFromCollectionFormProps {
    pokemon: PokemonFromCollection,
    onSubmit: (values: any) => Promise<void>;
    "data-testid"?: string;
}

export const PokemonFromCollectionForm = ({
                                              pokemon,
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
        initialValues={pokemon}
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
                        options={['pending', 'shipped', 'owned', 'perfect']}
                        render={statusToDisplay}
                    />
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
