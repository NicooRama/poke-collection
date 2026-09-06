import {Text, Button} from "@consus/react-ui";
import {Container, FlexContainer} from "../lib/@consus/react-ui/legacy";
import { useAllPokemons } from '../pokes/pokemon.hooks';
import { Pokemon } from '../collections/collection.interface';
import { PokemonsTypehead } from '../core/components/PokemonsTypehead/PokemonsTypehead';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import { PokemonForm } from './pokemonForm.interface';
import { PokemonFormService } from './pokemonForm.service';
import { FormContainer, FormInput } from '@consus/react-forms';
import { NotifierService } from '../shared/notifier.service';
import { history } from '../shared/history';
import { PokemonImage } from '../pokes/components/PokemonImage/PokemonImage';
import { useParams } from 'react-router-dom';
import { usePokemonForm } from './pokemonForm.hooks';

const validationSchema = Yup.object().shape({
    id: Yup.number().required('El id es requerido'),
    name: Yup.string().required('El nombre es requerido'),
    pokemonId: Yup.number(),
    pokemonName: Yup.string(),
    order: Yup.number(),
    image: Yup.object().shape({
        normal: Yup.string().nullable(),
        shiny: Yup.string().nullable(),
    }),
});

export const PokemonFormFormPage = () => {
    const {id = ''} = useParams<{id: string }>();
    const isEditing = !!id;
    const [existingForm, loadingForm] = usePokemonForm(id as string);
    const [pokemons] = useAllPokemons();

    const initialValues: PokemonForm = isEditing && existingForm ? {
        ...existingForm,
    } : {
        id: 0,
        name: '',
        pokemonId: 0,
        pokemonName: '',
        order: 0,
        image: { normal: '', shiny: '' },
    };

    const handleSubmit = async (values: PokemonForm, { setSubmitting }) => {
        setSubmitting(true);
        try {
            if (isEditing) {
                await PokemonFormService.update(values);
                NotifierService.showSuccess('Forma de Pokémon actualizada correctamente');
            } else {
                await PokemonFormService.create(values);
                NotifierService.showSuccess('Forma de Pokémon guardada correctamente');
            }
            history.push('/pokemon-forms');
        } catch (e) {
            console.error(e);
            NotifierService.showError('Ocurrió un error al guardar la forma de Pokémon');
        }
        setSubmitting(false);
    };

    const handleSelectPokemon = (pokemon: Pokemon, setFieldValue: any) => {
        setFieldValue('pokemonId', pokemon.id);
        setFieldValue('pokemonName', pokemon.name);
    };

    if (isEditing && loadingForm) return null;

    return (
        <Container>
            <FormContainer>
                <Text size={'xlg'} weight={'semiBold'}>
                    {isEditing ? 'Editar forma de pokémon' : 'Agregar forma de pokémon'}
                </Text>
                <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSubmit} enableReinitialize>
                    {({ values, isSubmitting, setFieldValue }) => (
                        <Form>
                            <FlexContainer direction={'column'} gap={'lg'}>
                                <PokemonsTypehead
                                    pokemons={pokemons}
                                    onSelectPokemon={(pokemon: Pokemon) => handleSelectPokemon(pokemon, setFieldValue)}
                                />
                                {values.pokemonName && (
                                    <Text size={'sm'}>Pokémon seleccionado: {values.pokemonName} (#{values.pokemonId})</Text>
                                )}
                                <FormInput name="id" label="ID" type="number" />
                                <FormInput name="name" label="Nombre" />
                                <FormInput name="order" label="Orden" type="number" />
                                <FormInput name="image.normal" label="Imagen Normal (URL)" />
                                <FormInput name="image.shiny" label="Imagen Shiny (URL)" />
                                {values.image?.normal && (
                                    <PokemonImage size={100} src={values.image.normal} alt={values.name} />
                                )}
                                <Button type="submit" disabled={isSubmitting}>
                                    {isEditing ? 'Actualizar' : 'Guardar'}
                                </Button>
                            </FlexContainer>
                        </Form>
                    )}
                </Formik>
            </FormContainer>
        </Container>
    );
};
