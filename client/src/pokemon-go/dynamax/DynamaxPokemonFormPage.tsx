import React from 'react';
import {Text, Button, TrashButton, Divider} from "@consus/react-ui";
import {Container, FlexContainer, GridContainer} from "../../lib/@consus/react-ui/legacy";
import { useAllPokemons } from '../../pokes/pokemon.hooks';
import { Pokemon } from '../../collections/collection.interface';
import { PokemonsTypehead } from '../../core/components/PokemonsTypehead/PokemonsTypehead';
import { FieldArray, Form, Formik } from 'formik';
import * as Yup from 'yup';
import { DynamaxPokemon } from './dynamaxPokemon.interface';
import { DynamaxPokemonService } from './dynamaxPokemon.service';
import {FormContainer} from '@consus/react-forms';
import { NotifierService } from '../../shared/notifier.service';
import { history } from '../../shared/history';
import { displayPokemon } from '../../home/pokemon.utils';
import { PokemonImage } from '../../pokes/components/PokemonImage/PokemonImage';
import styles from './DynamaxPokemonFormPage.module.css';

interface FormValues {
    pokemons: DynamaxPokemon[];
}

const validationSchema = () => Yup.object().shape({
    pokemons: Yup.array().of(
        Yup.object().shape({
            id: Yup.number().required(),
            number: Yup.number().required(),
            name: Yup.string().required(),
            region: Yup.string().required(),
            type: Yup.string().oneOf(['dynamax', 'gigantamax']).required(),
        })
    ),
});

export const DynamaxPokemonFormPage = () => {
    const [pokemons, loading] = useAllPokemons();

    const initialValues: FormValues = {
        pokemons: [],
    };

    const handleSubmit = async (values: FormValues, { setSubmitting }) => {
        setSubmitting(true);
        try {
            await Promise.all(values.pokemons.map((poke) => DynamaxPokemonService.create(poke)));
            NotifierService.showSuccess('Pokémon Dynamax guardados correctamente');
            history.push('/go/dynamax');
        } catch (e) {
            console.error(e);
            NotifierService.showError('Ocurrió un error al guardar los Pokémon Dynamax');
        }
        setSubmitting(false);
    };

    const pokemonToDynamax = (pokemon: Pokemon): DynamaxPokemon => {
        return ({
            id: pokemon.id,
            number: pokemon.number,
            name: pokemon.name,
            region: pokemon.region,
            type: pokemon.name.includes('gmax') ? 'gigantamax' : 'dynamax',
        });
    }

    return (
        <Container>
            <FormContainer>
                <Text size={'xlg'} weight={'semiBold'}>Agregar dynamaxs</Text>
                <Formik initialValues={initialValues} validationSchema={validationSchema()} onSubmit={handleSubmit}>
                    {({ values, isSubmitting }) => (
                        <Form>
                            <FieldArray name="pokemons">
                                {({ push, remove }) => (
                                    <FlexContainer direction={'column'} gap={'lg'}>
                                        <PokemonsTypehead
                                            pokemons={pokemons}
                                            onSelectPokemon={(pokemon: Pokemon) => {
                                                const exists = values.pokemons.find(p => p.id === pokemon.id);
                                                if (!exists) push(pokemonToDynamax(pokemon));
                                            }}
                                        />
                                        <Divider />
                                        {values.pokemons.length > 0 && (
                                            <GridContainer className={styles.dynamaxContainer} columns={'auto 50px 1fr auto'} gap={'md'}>
                                                {values.pokemons.map((poke, index) => (
                                                    <React.Fragment key={poke.id + '-' + index}>
                                                        <Text size={'sm'}>#{poke.number}</Text>
                                                        <PokemonImage size={50} src={pokemons.find(p => p.id === poke.id)?.image?.normal} alt={poke.name} />
                                                        <Text size={'sm'}>{displayPokemon(poke)}</Text>
                                                        <TrashButton type="button" mini onClick={() => remove(index)} />
                                                    </React.Fragment>
                                                ))}
                                            </GridContainer>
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