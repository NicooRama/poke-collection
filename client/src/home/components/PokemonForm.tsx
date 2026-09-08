import {Button, LoaderWrapper, Overline} from '@consus/react-ui';
import {Form, Formik} from 'formik';
import * as Yup from 'yup';
import {FormCheckbox} from '@consus/react-forms';
import {PokemonProvidersForm} from './PokemonProvidersForm';
import {PokemonFigure} from '../../groups/group.interface';
import {Provider} from '../../providers/provider.interface';
import styles from './PokemonForm.module.css';

interface PokemonFormProps {
    pokemon: PokemonFigure;
    providers: Provider[];
    onSubmit: (values: any) => Promise<void>;
}

const validationSchema = Yup.object().shape({});

/**
 * Edición de una figura: de qué tipo es y dónde se consigue.
 *
 * ─── Por qué ya no tiene el estado ───────────────────────────────────────────
 * Tenía un grupo de radios con `['pending', 'shipped', 'owned']` — TRES de los
 * cuatro estados que maneja la app: desde acá no se podía marcar "perfecto",
 * aunque la miniatura de la grilla sí lo ciclaba. Ahora el estado se cambia en
 * la cabecera del modal, que ofrece los cuatro y aplica al toque. El valor
 * viaja igual en el submit: `initialValues` copia la figura entera.
 */
export const PokemonForm = ({pokemon, providers, onSubmit}: PokemonFormProps) => {
    const handleSubmit = async (values: any, {setSubmitting}: any) => {
        setSubmitting(true);
        try {
            await onSubmit({...values, position: undefined, groupId: undefined});
        } catch (e) {
            console.error(e);
        }
        setSubmitting(false);
    };

    return (
        <Formik initialValues={{...pokemon}}
                validationSchema={validationSchema}
                enableReinitialize={true}
                onSubmit={handleSubmit}>
            {({isSubmitting}) => (
                <Form>
                    <div className={styles.formContainer}>
                        <div className={styles.section}>
                            <Overline tag={'h3'}>Tipos</Overline>
                            <div className={styles.variantsCheckboxes}>
                                <FormCheckbox name={'isOriginal'} label={'Es original'}/>
                                <FormCheckbox name={'isVintage'} label={'Es vintage'}/>
                                <FormCheckbox name={'withBox'} label={'Con caja'}/>
                                <FormCheckbox name={'isBootLeg'} label={'Es bootleg'}/>
                            </div>
                        </div>

                        <div className={styles.section}>
                            <PokemonProvidersForm providers={providers}/>
                        </div>

                        <div className={styles.saveBar}>
                            <LoaderWrapper loading={isSubmitting}>
                                <Button type={'submit'} variant={'solid'} intent={'brand'}>Guardar</Button>
                            </LoaderWrapper>
                        </div>
                    </div>
                </Form>
            )}
        </Formik>
    );
};
