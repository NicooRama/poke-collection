import {Button, Divider, LoaderWrapper, Text} from "@consus/react-ui"
import {Form, Formik} from "formik"
import * as Yup from 'yup';
import {FormCheckbox, FormRadioGroup} from "@consus/react-forms";
import {statusToDisplay} from "../pokemon.utils";
import {PokemonProvidersForm} from "./PokemonProvidersForm";
import {PokemonFigure} from "../../groups/group.interface";
import {Provider} from "../../providers/provider.interface";
import styles from "./PokemonForm.module.css";

interface PokemonFormProps {
    pokemon: PokemonFigure;
    providers: Provider[];
    onSubmit: (values: any) => Promise<void>;
}

const validationSchema = () => Yup.object().shape({});
const initialValues = (pokemon: PokemonFigure) => ({
    ...pokemon,
});

export const PokemonForm = ({
                                pokemon,
                                providers,
                                onSubmit,
                            }: PokemonFormProps) => {
    const handleSubmit = async (values: any, {setSubmitting}: any) => {
        const pokemon = {
            ...values,
            position: undefined,
            groupId: undefined,
        };
        setSubmitting(true);
        try {
            await onSubmit(pokemon);
        } catch (e) {
            setSubmitting(false);
            console.error(e);
        }
        setSubmitting(false);
    }

    return <Formik
        initialValues={initialValues(pokemon)}
        validationSchema={validationSchema()}
        enableReinitialize={true}
        onSubmit={handleSubmit}
    >
        {({isSubmitting}) => (
            <Form>
                <div className={styles.formContainer}>
                    <div className={styles.section}>
                        <Text className={styles.sectionLabel} size={'xxs'} color={'fade'}>Estado</Text>
                        <FormRadioGroup
                            name={'status'}
                            options={['pending', 'shipped', 'owned']}
                            render={statusToDisplay}
                        />
                    </div>
                    <div className={styles.section}>
                        <Text className={styles.sectionLabel} size={'xxs'} color={'fade'}>Tipos</Text>
                        <div className={styles.variantsCheckboxes}>
                            <FormCheckbox className={styles.checkbox} name={'isOriginal'} label={'Es original'}/>
                            <FormCheckbox className={styles.checkbox} name={'isVintage'} label={'Es vintage'}/>
                            <FormCheckbox className={styles.checkbox} name={'withBox'} label={'Con caja'}/>
                            <FormCheckbox className={styles.checkbox} name={'isBootLeg'} label={'Es bootleg'}/>
                        </div>
                    </div>
                    <Divider/>
                    <PokemonProvidersForm providers={providers}/>
                    <div className={styles.saveBar}>
                        <LoaderWrapper loading={isSubmitting}>
                            <Button type={'submit'}>Guardar</Button>
                        </LoaderWrapper>
                    </div>
                </div>
            </Form>
        )}
    </Formik>
}
