import React from 'react';
import { Container, FlexContainer, GridContainer, Text, Button, TrashButton, Divider } from '@consus/react-ui';
import { useAllPokemons } from '../pokes/pokemon.hooks';
import { Pokemon } from '../collections/collection.interface';
import { PokemonsTypehead } from '../core/components/PokemonsTypehead/PokemonsTypehead';
import { FieldArray, Form, Formik } from 'formik';
import * as Yup from 'yup';
import { PokemonForm } from './pokemonForm.interface';
import { PokemonFormService } from './pokemonForm.service';
import { FormContainer } from '@consus/react-forms';
import { NotifierService } from '../shared/notifier.service';
import { history } from '../shared/history';
import { displayPokemon } from '../home/pokemon.utils';
import { PokemonImage } from '../pokes/components/PokemonImage/PokemonImage';
import styled from 'styled-components';

interface FormValues {
    pokemons: PokemonForm[];
}

const validationSchema = () => Yup.object().shape({
    pokemons: Yup.array().of(
        Yup.object().shape({
            id: Yup.number().required(),
            name: Yup.string().required(),
        })
    ),
});

const FormGrid = styled(GridContainer)`
    align-items: center;
`

export const PokemonFormFormPage = () => {
    const [pokemons, loading] = useAllPokemons();

    const initialValues: FormValues = {
        pokemons: [],
    };

    const handleSubmit = async (values: FormValues, { setSubmitting }) => {
        setSubmitting(true);
        try {
            await Promise.all(values.pokemons.map((form) => PokemonFormService.create(form)));
            NotifierService.showSuccess('Formas de Pokémon guardadas correctamente');
            history.push('/pokemon-forms');
        } catch (e) {
            console.error(e);
            NotifierService.showError('Ocurrió un error al guardar las formas de Pokémon');
        }
        setSubmitting(false);
    };

    const pokemonToForm = (pokemon: Pokemon): PokemonForm => {
        return ({
            id: pokemon.id,
            name: pokemon.name,
            pokemonId: pokemon.id,
            pokemonName: pokemon.name,
        });
    }

    return (
        <Container>
            <FormContainer>
                <Text size={'xlg'} weight={'semiBold'}>Agregar formas de pokémon</Text>
                <Formik initialValues={initialValues} validationSchema={validationSchema()} onSubmit={handleSubmit}>
                    {({ values, isSubmitting }) => (
                        <Form>
                            <FieldArray name="pokemons">
                                {({ push, remove }) => (
                                    <FlexContainer direction={'column'} gap={'md'}>
                                        <PokemonsTypehead
                                            pokemons={pokemons}
                                            onSelectPokemon={(pokemon: Pokemon) => {
                                                const exists = values.pokemons.find(p => p.id === pokemon.id);
                                                if (!exists) push(pokemonToForm(pokemon));
                                            }}
                                        />
                                        <Divider />
                                        {values.pokemons.length > 0 && (
                                            <FormGrid columns={'auto 50px 1fr auto'} gap={'sm'}>
                                                {values.pokemons.map((form, index) => (
                                                    <React.Fragment key={form.id + '-' + index}>
                                                        <Text size={'sm'}>#{form.id}</Text>
                                                        <PokemonImage size={50} src={form.image?.normal} alt={form.name} />
                                                        <Text size={'sm'}>{displayPokemon(form)}</Text>
                                                        <TrashButton type="button" mini onClick={() => remove(index)} />
                                                    </React.Fragment>
                                                ))}
                                            </FormGrid>
                                        )}
                                        <Button type="submit" disabled={values.pokemons.length === 0 || isSubmitting}>Guardar</Button>
                                    </FlexContainer>
                                )}
                            </FieldArray>
                        </Form>
                    )}
                </Formik>
            </FormContainer>
        </Container>
    );
};
