import { Card, Container, List, mobileMediaQuery, NewEntityCard, NotFound,
    SelectEntityCard, SkeletonList, SkeletonLoader, SkeletonSquare } from '@consus/react-ui';
import { useHistory, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { Pokeball } from './pokeball.interface';
import { PokeballCard } from './components/PokeballCard';
import { PokeballForm } from './components/PokeballForm';
import { PokeballDetails } from './components/PokeballDetails';
import {
    usePokeballs,
    useRemovePokeball,
    useSavePokeball,
    useSelectedPokeball,
    useUpdatePokeball,
} from './pokeball.hooks';

const StyledContainer = styled(Container)`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  ${mobileMediaQuery} {
    grid-template-columns: 1fr;
  }
`;

const StyledNotFound = styled(NotFound)`
  margin-top: 0;
  min-height: calc(400px - ${({ theme }: any) => theme.spacing.md * 2}px);

  p {
    margin-bottom: 0;
  }
`;

interface Props {
    formView?: boolean;
}

const StyledNewEntityCard = styled(NewEntityCard)`
  width: fill-available;
`;

export const PokeballsPage = ({ formView = false }: Props) => {
    const params = useParams<{ id: string }>();
    const history = useHistory();

    const [pokeballs, loading] = usePokeballs();

    const [savePokeball] = useSavePokeball();
    const [removePokeball] = useRemovePokeball();
    const [updatePokeball] = useUpdatePokeball(true);

    const [selectedPokeball, loadingPokeball, pokeballError] = useSelectedPokeball(params.id);

    const selectPokeball = (pokeball: Pokeball) => {
        history.push(`/pokeballs/${pokeball._id}`);
    };

    const handleSubmitForm = async (pokeball: Pokeball) => {
        let response;
        if (!selectedPokeball) {
            response = await handleSavePokeball(pokeball);
        } else {
            response = await handleUpdatePokeball(pokeball);
        }
        history.push(`/pokeballs/${response.data.data._id}`);
    };

    const handleSavePokeball = async (pokeball: Pokeball) => {
        return await savePokeball(pokeball);
    };

    const handleUpdatePokeball = async (pokeball: Pokeball) => {
        return await updatePokeball(pokeball);
    };

    const handleRemovePokeball = async (event: Event, pokeball: Pokeball) => {
        event.stopPropagation();
        await removePokeball(pokeball._id as string);
        history.push('/pokeballs');
    };

    const renderPokeballs: any[] = [{ type: 'form' }, ...pokeballs];

    const switchToFormMode = () => {
        history.push('/pokeballs/nuevo');
    };

    const handleShowEditForm = () => {
        history.push(`/pokeballs/${selectedPokeball._id}/editar`);
    };

    return (
        <StyledContainer>
            <SkeletonLoader loading={loading} skeleton={<SkeletonList cardQuantity={5} cardWidth={'88px'} />}>
                <List
                    items={renderPokeballs}
                    activeItem={selectedPokeball}
                    paginated={true}
                    paginationProps={{
                        hideOnSinglePage: true,
                        pageSize: 10,
                    }}
                    render={((pokeball: any) => {
                        return pokeball.type === 'form' ? (
                            <StyledNewEntityCard description={'Crear una nueva pokeball'} onClick={switchToFormMode} />
                        ) : (
                            <PokeballCard
                                pokeball={pokeball}
                                onClick={() => selectPokeball(pokeball)}
                                active={selectedPokeball?._id === pokeball._id}
                                onClickRemove={(event) => handleRemovePokeball(event as any, pokeball)}
                            />
                        );
                    }) as any}
                />
            </SkeletonLoader>
            {!switchToFormMode && !selectedPokeball && !loadingPokeball && !pokeballError && (
                <SelectEntityCard text={'Seleccioná una pokeball'} />
            )}
            {formView ? (
                <Card>
                    <PokeballForm pokeball={selectedPokeball} onSubmit={handleSubmitForm} />
                </Card>
            ) : (
                <SkeletonLoader loading={loadingPokeball} skeleton={<SkeletonSquare height={'400px'} />}>
                    {selectedPokeball ? (
                        <Card>
                            <PokeballDetails pokeball={selectedPokeball} onEditClick={handleShowEditForm} />
                        </Card>
                    ) : pokeballError ? (
                        <Card>
                            <StyledNotFound
                                message={'No pudimos encontrar la pokeball que estas buscando'}
                                showButton={false}
                                onClick={() => {}}
                            />
                        </Card>
                    ) : (
                        <div />
                    )}
                </SkeletonLoader>
            )}
        </StyledContainer>
    );
};
