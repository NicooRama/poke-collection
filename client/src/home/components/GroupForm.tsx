import {Button, LoaderWrapper} from "@consus/react-ui"
import {Form, Formik} from "formik"
import * as Yup from 'yup';
import {PokemonProvidersForm} from "./PokemonProvidersForm";
import {Group} from "../../groups/group.interface";
import {Provider} from "../../providers/provider.interface";
import styles from "./GroupForm.module.css";

interface GroupFormProps {
    providers: Provider[];
    onSubmit: (values: any) => Promise<void>;
    group: Group;
}

const validationSchema = () => Yup.object().shape({});
const initialValues = (group: any, pokemonOptions?: { name: string, image: string }[]) => {
    const values: Group = JSON.parse(JSON.stringify(group));
    if(!pokemonOptions) return values;
    values.providers.forEach((provider) => {
        provider.options.forEach((option) => {
            option.pokemons = pokemonOptions.filter((pokemonOption) => option?.pokemons?.some((pokemon) => pokemon.name === pokemonOption.name))
        })
    })
    return values;
};

export const GroupForm = ({
                              group,
    providers,
                              onSubmit,
                          }: GroupFormProps) => {
    const pokemonOptions = group ? group.pokemons.map(({name, image}) => ({name, image})) : undefined;

    const handleSubmit = async (values: any, {setSubmitting}: any) => {
        const groupToPersist = JSON.parse(JSON.stringify(values));
        groupToPersist.pokemons.forEach((pokemon: any) => {
            pokemon.position = undefined;
        })
        setSubmitting(true);
        try {
            await onSubmit(groupToPersist);
        } catch (e) {
            setSubmitting(false);
            console.error(e);
        }
        setSubmitting(false);
    }

    return <Formik
        initialValues={initialValues(group, pokemonOptions)}
        validationSchema={validationSchema()}
        enableReinitialize={true}
        onSubmit={handleSubmit}
    >
        {({              isSubmitting,
          }) => {
            return (<Form>
                <div className={styles.container}>
                    <PokemonProvidersForm providers={providers} pokemonOptions={pokemonOptions} />
                    <LoaderWrapper loading={isSubmitting} center={true}>
                        <Button type={'submit'}>Guardar</Button>
                    </LoaderWrapper>
                </div>
            </Form>)
        }}
    </Formik>
}
