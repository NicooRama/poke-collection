import { Button, Card, FlexContainer, LoaderWrapper, Text, Divider } from '@consus/react-ui';
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import styled from 'styled-components';
import { useState, useEffect, useRef } from 'react';
import { Pokeball } from '../../pokeballs/pokeball.interface';
import { PokemonPokeballs, PokemonGender, PokemonVariant } from '../pokemonPokeballs.interface';
import { PokeballImage } from '../../pokeballs/components/PokeballImage';
import { Pokemon } from '../../collections/collection.interface';
import { displayPokemon } from '../../home/pokemon.utils';
import { PokemonImage } from '../../pokes/components/PokemonImage/PokemonImage';
import { PokemonForm } from '../../collections/collection.interface';

const Container = styled.div`
  display: grid;
  grid-template-rows: auto auto 1fr auto;
  gap: ${({ theme }: any) => theme.spacing.md}px;
`;

const StyledPokemonImage = styled(PokemonImage)`
    margin: 0;
`;

const FieldRow = styled(FlexContainer)`
  align-items: center;
`;

const PokeballsGrid = styled.div`
  display: flex;
  gap: ${({ theme }: any) => theme.spacing.md}px;
  flex-wrap: wrap;
`;

const FormOption = styled.div<{ active: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }: any) => theme.spacing.xxs}px;
  padding: ${({ theme }: any) => theme.spacing.xs}px;
  border: 2px solid ${({ active, theme }: any) => active ? theme.colors.primary.normal : theme.colors.border};
  border-radius: ${({ theme }: any) => theme.borderRadius}px;
  cursor: pointer;
  transition: border-color 0.2s ease;
  background-color: ${({ active, theme }: any) => active ? theme.colors.primary.lighten : 'transparent'};

  &:hover {
    border-color: ${({ theme }: any) => theme.colors.primary.normal};
  }
`;

const FormImageContainer = styled(PokemonImage)`
  margin: 0;
  width: 48px;
  height: 48px;
`;

const RecentPokeballsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }: any) => theme.spacing.xs}px;
`;

const RecentPokeballRow = styled.div`
  display: flex;
  align-items: center;
    justify-content: center;
  gap: ${({ theme }: any) => theme.spacing.xs}px;
  padding: ${({ theme }: any) => theme.spacing.xs}px;
  border: 1px solid ${({ theme }: any) => theme.colors.border};
  border-radius: ${({ theme }: any) => theme.borderRadius}px;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
      background-color: ${({ theme }: any) => theme.colors.primary.normal};
  }
`;

interface Props {
  pokemon: Pokemon;
  initialValues: PokemonPokeballs;
  pokeballs: Pokeball[];
  loading: boolean;
  onSubmit: (values: PokemonPokeballs) => Promise<void>;
  onDelete?: (doc: PokemonPokeballs) => Promise<void>;
  onFormChange?: (formName: string | null) => void;
  onVariantChange?: (variant: string) => void;
}

const validationSchema = Yup.object().shape({
  variant: Yup.mixed<PokemonVariant>().oneOf(['normal', 'shiny']).required(),
  gender: Yup.mixed<PokemonGender>().nullable(),
  formName: Yup.string().nullable(),
  pokeballKeys: Yup.array().of(Yup.string().required()).min(1, 'Elegí al menos una pokeball'),
});

export const PokemonPokeballForm = ({ pokemon, initialValues, pokeballs, loading, onSubmit, onDelete, onFormChange, onVariantChange }: Props) => {
  const [recents, setRecents] = useState<string[][]>([]);

  useEffect(() => {
    const storedRecents = localStorage.getItem('recent-pokeball-keys');
    if (storedRecents) {
      setRecents(JSON.parse(storedRecents));
    }
  }, []);

  const saveToRecents = (pokeballKeys: string[]) => {
    const newRecents = [pokeballKeys, ...recents.filter(r => JSON.stringify(r) !== JSON.stringify(pokeballKeys))].slice(0, 5);
    setRecents(newRecents);
    localStorage.setItem('recent-pokeball-keys', JSON.stringify(newRecents));
  };

  const handleSubmit = async (values: PokemonPokeballs, { setSubmitting }: any) => {
    setSubmitting(true);
    try {
      await onSubmit(values);
      saveToRecents(values.pokeballKeys);
    } finally {
      setSubmitting(false);
    }
  };

  const togglePokeball = (values: PokemonPokeballs, pokeballKey: string): string[] => {
    const set = new Set(values.pokeballKeys || []);
    if (set.has(pokeballKey)) {
      set.delete(pokeballKey);
    } else {
      set.add(pokeballKey);
    }
    return Array.from(set.values());
  };

  return (
    <Card>
      <Formik
        enableReinitialize
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ values, setFieldValue, handleSubmit, isSubmitting }) => {
          useEffect(() => {
            onFormChange?.(values.formName || null);
          }, [values.formName]);

          useEffect(() => {
            onVariantChange?.(values.variant);
          }, [values.variant]);

          return (
          <Form>
            <FlexContainer direction='column' gap='xs'>
              <FlexContainer direction="row" gap="xs" align='center'>
                <StyledPokemonImage src={
                  pokemon.forms?.find(f => f.name === values.formName)?.image?.[values.variant]
                  || pokemon.image[values.variant]
                } alt={pokemon.name} size='small' />
                <Text size="md" weight="semiBold">
                  Asociación para {displayPokemon(pokemon)}
                </Text>
              </FlexContainer>
              <Divider />
              <Container>
                <FieldRow direction="row" gap="md">
                  <FlexContainer direction="column" gap="xxs">
                    <Text size="sm">
                      Género
                    </Text>
                    <FlexContainer direction="row" gap="xs">
                      <Button
                        type="button"
                        variant={values.gender == null ? 'primary' : 'secondary'}
                        onClick={() => setFieldValue('gender', null)}
                      >
                        Sin género
                      </Button>
                      <Button
                        type="button"
                        variant={values.gender === 'male' ? 'primary' : 'secondary'}
                        onClick={() => setFieldValue('gender', 'male')}
                      >
                        Macho
                      </Button>
                      <Button
                        type="button"
                        variant={values.gender === 'female' ? 'primary' : 'secondary'}
                        onClick={() => setFieldValue('gender', 'female')}
                      >
                        Hembra
                      </Button>
                    </FlexContainer>
                  </FlexContainer>
                </FieldRow>
                <FieldRow direction="row" gap="md">
                  <FlexContainer direction="column" gap="xxs">
                    <Text size="sm">
                      Variante
                    </Text>
                    <FlexContainer direction="row" gap="xs">
                      <Button
                        type="button"
                        variant={values.variant === 'normal' ? 'primary' : 'secondary'}
                        onClick={() => setFieldValue('variant', 'normal')}
                      >
                        Normal
                      </Button>
                      <Button
                        type="button"
                        variant={values.variant === 'shiny' ? 'primary' : 'secondary'}
                        onClick={() => setFieldValue('variant', 'shiny')}
                      >
                        Shiny
                      </Button>
                    </FlexContainer>
                  </FlexContainer>
                </FieldRow>
                {pokemon.forms?.length > 1 && (
                  <FlexContainer direction="column" gap="xxs">
                    <Text size="sm">Forma</Text>
                    <FlexContainer direction="row" gap="xs" wrap="wrap">
                      {pokemon.forms.map((form: PokemonForm) => {
                        const formImage = form.image?.[values.variant] || pokemon.image[values.variant];
                        const isActive = values.formName === form.name;
                        return (
                          <FormOption
                            key={form.name}
                            active={isActive}
                            onClick={() => setFieldValue('formName', form.name)}
                          >
                            <FormImageContainer src={formImage} alt={form.name} size='small' />
                            <Text size="xxs" textAlign="center">{displayPokemon(form)}</Text>
                          </FormOption>
                        );
                      })}
                    </FlexContainer>
                  </FlexContainer>
                )}

                <FlexContainer direction="column" gap="xxs">
                  <Text size="sm" weight="semiBold">
                    Pokeballs
                  </Text>
                  <PokeballsGrid>
                    {pokeballs.map((pokeball) => {
                      const index = values.pokeballKeys.findIndex((key) => key === pokeball.key);
                      const onClick = () => {
                        setFieldValue('pokeballKeys', togglePokeball(values, pokeball.key));
                      };
                      return (
                        <PokeballImage pokeball={pokeball} onClick={onClick} active={index !== -1} order={index + 1} />
                      );
                    })}
                  </PokeballsGrid>
                </FlexContainer>

                {recents.length > 0 && (
                  <FlexContainer direction="column" gap="xxs">
                    <Text size="xs" weight="semiBold">
                      Recientes
                    </Text>
                    <RecentPokeballsContainer>
                      {recents.map((recentPokeballKeys, index) => {
                        const onClick = () => {
                          setFieldValue('pokeballKeys', recentPokeballKeys);
                        };
                        return (
                          <RecentPokeballRow key={index} onClick={onClick}>
                            {recentPokeballKeys.map((pokeballKey) => {
                              const pokeball = pokeballs.find(p => p.key === pokeballKey);
                              return pokeball ? (
                                <PokeballImage
                                  key={pokeballKey}
                                  pokeball={pokeball}
                                  onClick={() => {}}
                                  active={false}
                                  order={0}
                                />
                              ) : null;
                            })}
                          </RecentPokeballRow>
                        );
                      })}
                    </RecentPokeballsContainer>
                  </FlexContainer>
                )}

                <FlexContainer direction="row" justify="space-between" gap="md">
                  {onDelete && values._id && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={async () => {
                        await onDelete(values);
                      }}
                    >
                      Eliminar asociación
                    </Button>
                  )}
                  <LoaderWrapper loading={isSubmitting || loading} center>
                    <Button type="submit" onClick={handleSubmit}>
                      Guardar asociación
                    </Button>
                  </LoaderWrapper>
                </FlexContainer>
              </Container>
            </FlexContainer>
          </Form>
        )}}
      </Formik>
    </Card>
  );
};
