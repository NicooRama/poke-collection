import React from 'react';
import { Container, FlexContainer, GridContainer, Text, Button, TrashButton, Divider } from '@consus/react-ui';
import { useAllPokemons } from '../../pokes/pokemon.hooks';
import { Pokemon } from '../../collections/collection.interface';
import { PokemonsTypehead } from '../../core/components/PokemonsTypehead/PokemonsTypehead';
import { FieldArray, Form, Formik } from 'formik';
import * as Yup from 'yup';
import { ShadowPokemon } from './shadowPokemon.interface';
import { ShadowPokemonService } from './shadowPokemon.service';
import { FormContainer, FormRadioGroup } from '@consus/react-forms';
import { NotifierService } from '../../shared/notifier.service';
import { history } from '../../shared/history';
import { displayPokemon } from '../../home/pokemon.utils';
import { PokemonImage } from '../../pokes/components/PokemonImage/PokemonImage';
import styled from 'styled-components';

interface FormValues {
    pokemons: ShadowPokemon[];
}

const validationSchema = () => Yup.object().shape({
    pokemons: Yup.array().of(
        Yup.object().shape({
            id: Yup.number().required(),
            number: Yup.number().required(),
            name: Yup.string().required(),
            region: Yup.string().required(),
        })
    ),
});

const ShadowContainer = styled(GridContainer)`
    align-items: center;
`

export const ShadowPokemonFormPage = () => {
    const [pokemons, loading] = useAllPokemons();

    const initialValues: FormValues = {
        pokemons: [],
    };

    const handleSubmit = async (values: FormValues, { setSubmitting }) => {
        setSubmitting(true);
        try {
            await Promise.all(values.pokemons.map((poke) => ShadowPokemonService.create(poke)));
            NotifierService.showSuccess('Pokémon Sombra guardados correctamente');
            history.push('/go/shadow');
        } catch (e) {
            console.error(e);
            NotifierService.showError('Ocurrió un error al guardar los Pokémon Sombra');
        }
        setSubmitting(false);
    };

    const pokemonToShadow = (pokemon: Pokemon): ShadowPokemon => {
        return ({
            id: pokemon.id,
            number: pokemon.number,
            name: pokemon.name,
            region: pokemon.region,
        });
    }

    return (
        <Container>
            <FormContainer>
                <Text size={'xlg'} weight={'semiBold'}>Agregar pokémon sombra</Text>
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
                                                if (!exists) push(pokemonToShadow(pokemon));
                                            }}
                                        />
                                        <Divider />
                                        {values.pokemons.length > 0 && (
                                            <ShadowContainer columns={'auto 50px 1fr auto'} gap={'sm'}>
                                                {values.pokemons.map((poke, index) => (
                                                    <React.Fragment key={poke.id + '-' + index}>
                                                        <Text size={'sm'}>#{poke.number}</Text>
                                                        <PokemonImage size={50} src={pokemons.find(p => p.id === poke.id)?.image?.normal} alt={poke.name} />
                                                        <Text size={'sm'}>{displayPokemon(poke)}</Text>
                                                        <TrashButton type="button" mini onClick={() => remove(index)} />
                                                    </React.Fragment>
                                                ))}
                                            </ShadowContainer>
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
