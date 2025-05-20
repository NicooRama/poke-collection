
import {useParams} from "react-router-dom";
import {usePokedex, useSavePokedex, useUpdatePokedex } from "./pokedex.hooks";
import { PokedexForm} from "./components/PokedexForm/PokedexForm";
import { PokedexFormSkeleton} from "./components/PokedexForm/PokedexFormSkeleton";
import {Container, SkeletonLoader} from '@consus/react-ui';

interface Props {
    editMode?: boolean
}

export const PokedexFormPage = ({editMode = false}: Props) => {
    const {id} = useParams<{id: string}>();
    const [pokedex, isLoading] = usePokedex(id);
    const [savePokedex] = useSavePokedex();
    const [updatePokedex] = useUpdatePokedex();

    const handleSubmit = async (values: any) => {
        if(editMode) {
            await updatePokedex(values);
        } else {
            await savePokedex(values);
        }
    }

    return (<Container>
        <SkeletonLoader loading={isLoading} skeleton={<PokedexFormSkeleton />}>
            <PokedexForm pokedex={editMode ? pokedex : undefined} onSubmit={handleSubmit}/>
        </SkeletonLoader>
    </Container>)
};
