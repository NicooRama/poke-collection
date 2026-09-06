import {Button, Card, LoaderWrapper, Text, Divider} from "@consus/react-ui";
import {FlexContainer} from "../../lib/@consus/react-ui/legacy";
import { Form, Formik } from 'formik';
import * as Yup from 'yup';
import {useState, useEffect} from 'react';
import { Pokeball } from '../../pokeballs/pokeball.interface';
import { PokemonPokeballs, PokemonGender, PokemonVariant } from '../pokemonPokeballs.interface';
import { PokeballImage } from '../../pokeballs/components/PokeballImage';
import { Pokemon } from '../../collections/collection.interface';
import { displayPokemon } from '../../home/pokemon.utils';
import { PokemonImage } from '../../pokes/components/PokemonImage/PokemonImage';
import { PokemonForm } from '../../collections/collection.interface';
import styles from './PokemonPokeballForm.module.css';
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
  gender: Yup.mixed<NonNullable<PokemonGender>>().nullable(),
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
        {({ values, setFieldValue, isSubmitting }) => {
          useEffect(() => {
            onFormChange?.(values.formName || null);
          }, [values.formName]);

          useEffect(() => {
            onVariantChange?.(values.variant);
          }, [values.variant]);

          return (
          <Form>
            <FlexContainer direction='column' gap='sm'>
              <FlexContainer direction="row" gap="sm" align='center'>
                <PokemonImage className={styles.pokemonImage} src={
                  pokemon.forms?.find(f => f.name === values.formName)?.image?.[values.variant]
                  || pokemon.image[values.variant]
                } alt={pokemon.name} size='small' />
                <Text size="md" weight="semiBold">
                  Asociación para {displayPokemon(pokemon)}
                </Text>
              </FlexContainer>
              <Divider />
              <div className={styles.container}>
                <FlexContainer className={styles.fieldRow} direction="row" gap="lg">
                  <FlexContainer direction="column" gap="xs">
                    <Text size="sm">
                      Género
                    </Text>
                    <FlexContainer direction="row" gap="sm">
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
                </FlexContainer>
                <FlexContainer className={styles.fieldRow} direction="row" gap="lg">
                  <FlexContainer direction="column" gap="xs">
                    <Text size="sm">
                      Variante
                    </Text>
                    <FlexContainer direction="row" gap="sm">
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
                </FlexContainer>
                {pokemon.forms?.length > 1 && (
                  <FlexContainer direction="column" gap="xs">
                    <Text size="sm">Forma</Text>
                    <FlexContainer direction="row" gap="sm" wrap="wrap">
                      {pokemon.forms.map((form: PokemonForm) => {
                        const formImage = form.image?.[values.variant] || pokemon.image[values.variant];
                        const isActive = values.formName === form.name;
                        return (
                          <div className={styles.formOption}
                            key={form.name}
                            data-active={isActive || undefined}
                            onClick={() => setFieldValue('formName', form.name)}
                          >
                            <PokemonImage className={styles.formImage} src={formImage} alt={form.name} size='small' />
                            <Text size="xxs" textAlign="center">{displayPokemon(form)}</Text>
                          </div>
                        );
                      })}
                    </FlexContainer>
                  </FlexContainer>
                )}
                <FlexContainer direction="column" gap="xs">
                  <Text size="sm" weight="semiBold">
                    Pokeballs
                  </Text>
                  <div className={styles.pokeballsGrid}>
                    {pokeballs.map((pokeball) => {
                      const index = values.pokeballKeys.findIndex((key) => key === pokeball.key);
                      const onClick = () => {
                        setFieldValue('pokeballKeys', togglePokeball(values, pokeball.key));
                      };
                      return (
                        <PokeballImage pokeball={pokeball} onClick={onClick} active={index !== -1} order={index + 1} />
                      );
                    })}
                  </div>
                </FlexContainer>
                {recents.length > 0 && (
                  <FlexContainer direction="column" gap="xs">
                    <Text size="xs" weight="semiBold">
                      Recientes
                    </Text>
                    <div className={styles.recentPokeballs}>
                      {recents.map((recentPokeballKeys, index) => {
                        const onClick = () => {
                          setFieldValue('pokeballKeys', recentPokeballKeys);
                        };
                        return (
                          <div className={styles.recentPokeballRow} key={index} onClick={onClick}>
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
                          </div>
                        );
                      })}
                    </div>
                  </FlexContainer>
                )}
                <FlexContainer direction="row" justify="space-between" gap="lg">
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
                    <Button type="submit">
                      Guardar asociación
                    </Button>
                  </LoaderWrapper>
                </FlexContainer>
              </div>
            </FlexContainer>
          </Form>
        )}}
      </Formik>
    </Card>
  );
};
