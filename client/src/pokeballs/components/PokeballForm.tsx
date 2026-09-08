import {Button, Heading, LinkButton, Text} from '@consus/react-ui';
import {Form, Formik, useFormikContext} from 'formik';
import * as Yup from 'yup';
import {FormInput} from '@consus/react-forms';
import {Pokeball} from '../pokeball.interface';
import styles from './PokeballForm.module.css';

interface PokeballFormProps {
    pokeball?: Pokeball;
    onSubmit: (values: any) => Promise<void>;
    /** A dónde vuelve "Cancelar": el detalle si se está editando, el catálogo si no. */
    cancelTo: string;
}

const validationSchema = () =>
    Yup.object().shape({
        name: Yup.string().required('El nombre es obligatorio'),
        key: Yup.string().required('La clave es obligatoria'),
        image: Yup.string().url('Tiene que ser una URL').required('La imagen es obligatoria'),
    });

/**
 * La imagen que se está cargando, mientras se escribe la URL.
 *
 * El campo pide una dirección y no un archivo, así que sin esto no hay forma de
 * saber si apunta a lo que uno cree hasta después de guardar y volver al
 * detalle. Va acá adentro y no en el `Formik` de afuera porque necesita el valor
 * en vivo del campo.
 */
const ImagePreview = () => {
    const {values} = useFormikContext<{image?: string}>();
    const src = (values.image || '').trim();

    return (
        <div className={styles.preview}>
            {src
                ? <img className={styles.previewImg} src={src} alt={'Vista previa de la pokeball'}/>
                : <Text size={'xs'} color={'fade'}>Sin imagen</Text>}
        </div>
    );
};

export const PokeballForm = ({pokeball, onSubmit, cancelTo}: PokeballFormProps) => {
    const handleSubmit = async (values: any, {setSubmitting}: any) => {
        setSubmitting(true);
        try {
            await onSubmit(values);
        } catch (e) {
            console.error(e);
        }
        /* Sin `resetForm`: al guardar se navega al detalle y el formulario se
           desmonta. Vaciarlo antes dejaba los campos en blanco un instante. */
        setSubmitting(false);
    };

    return (
        <Formik initialValues={{name: '', key: '', image: '', ...pokeball}}
                validationSchema={validationSchema()}
                enableReinitialize={true}
                onSubmit={handleSubmit}>
            {({isSubmitting}) => (
                <Form>
                    <div className={styles.container}>
                        <Heading level={2} size={'md'}>
                            {pokeball ? `Editar ${pokeball.name}` : 'Nueva pokeball'}
                        </Heading>

                        <FormInput label={'Nombre'} name={'name'}/>
                        {/* La clave es con lo que el resto de la app referencia la
                            pokeball: `usePokeballsMap` arma el mapa con este valor. */}
                        <FormInput label={'Clave'}
                                   name={'key'}
                                   helperText={'Identificador interno, sin espacios: poke-ball'}/>
                        <FormInput label={'Imagen'} name={'image'} type={'url'} placeholder={'https://…'}/>
                        <ImagePreview/>

                        <div className={styles.actions}>
                            <LinkButton to={cancelTo} variant={'ghost'} intent={'neutral'}>Cancelar</LinkButton>
                            <Button type={'submit'} loading={isSubmitting}>Guardar</Button>
                        </div>
                    </div>
                </Form>
            )}
        </Formik>
    );
};
