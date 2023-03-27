/** @jsxImportSource @emotion/react */

import {Card, Container, List, mobileMediaQuery, NotFound, SkeletonList, SkeletonLoader, SkeletonSquare} from "@consus/react-ui-v2";
import styled from "@emotion/styled";
import {useEffect, useState} from "react";
import {NewEntityCard} from "../shared/components/new-entity-card/NewEntityCard";
import {SelectEntityCard} from "../shared/components/select-entity/SelectEntityCard";
import {Provider} from "./provider.interface";
import {ProviderCard} from "./components/ProviderCard";
import {ProviderForm} from "./components/ProviderForm";
import {ProviderDetails} from "./components/ProviderDetails";
import {useHistory} from "react-router-dom";
import {useParams} from "react-router-dom";
import {
    useProviders,
    useRemoveProvider,
    useSaveProvider,
    useSelectedProvider,
    useUpdateProvider
} from "./provider.hooks";

const StyledContainer = styled(Container)`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  ${mobileMediaQuery} {
    grid-template-columns: 1fr;
  }
`

const StyledNotFound = styled(NotFound)`
  margin-top: 0;
  min-height: calc(400px - ${({theme}: any) => theme.spacing.md * 2}px);

  p {
    margin-bottom: 0
  }
`

interface Props {
    formView: boolean;
}

const StyledNewEntityCard = styled(NewEntityCard)`
  width: fill-available;
`

export const ProvidersPage = ({formView = false}: Props) => {
    const params = useParams<{ id: string }>();
    const history = useHistory();

    const [providers, loading] = useProviders();

    const [saveProvider] = useSaveProvider();
    const [removeProvider] = useRemoveProvider();
    const [updateProvider] = useUpdateProvider(true);

    const [selectedProvider, loadingProvider, providerError] = useSelectedProvider(params.id);

    const selectProvider = (provider: Provider) => {
        history.push(`/proveedores/${provider._id}`);
    }

    const handleSubmitForm = async (provider: Provider) => {
        let response;
        if (!selectedProvider) {
            response = await handleSaveProvider(provider);
        } else {
            response = await handleUpdateProvider(provider);
        }
        history.push(`/proveedores/${response.data.data._id}`)
    }

    const handleSaveProvider = async (provider: Provider) => {
        return await saveProvider(provider);
    }

    const handleUpdateProvider = async (provider: Provider) => {
        return await updateProvider(provider);
    }

    const handleRemoveProvider = async (event: Event, provider: Provider) => {
        event.stopPropagation();
        await removeProvider(provider._id as string);
        history.push('/proveedores');
    }

    const renderProviders: any[] = [{type: 'form'}, ...providers]

    const switchToFormMode = () => {
        history.push('/proveedores/nuevo')
    }

    const handleShowEditForm = () => {
        history.push(`/proveedores/${selectedProvider._id}/editar`)
    }
    return (<StyledContainer>
        <SkeletonLoader loading={loading} skeleton={<SkeletonList cardQuantity={5} cardWidth={'88px'}/>}>
            <List items={renderProviders}
                  activeItem={selectedProvider}
                  paginated={true}
                  paginationProps={{
                      hideOnSinglePage: true,
                  }}
                  render={((provider: any, active: boolean) => {
                      return (provider.type === 'form') ?
                          <StyledNewEntityCard description={'Crear un nuevo proveedor'}
                                               onClick={switchToFormMode}/> :
                          <ProviderCard
                              provider={provider}
                              onClick={() => selectProvider(provider)}
                              active={selectedProvider?._id === provider._id}
                              onClickRemove={(event) => handleRemoveProvider(event, provider)}/>
                  }) as any}
            />
        </SkeletonLoader>
        {
            !switchToFormMode && !selectedProvider && !loadingProvider && !providerError &&
            <SelectEntityCard text={"Seleccioná un proveedor"}/>
        }
        {
            formView ? <Card>
                <ProviderForm provider={selectedProvider} onSubmit={handleSubmitForm}/>
            </Card> : (
                <SkeletonLoader loading={loadingProvider} skeleton={<SkeletonSquare height={'400px'}/>}>
                    {
                        selectedProvider ? <Card>
                                <ProviderDetails provider={selectedProvider} onEditClick={handleShowEditForm}/>
                            </Card> :
                            providerError ? <Card>
                                <StyledNotFound message={'No pudimos encontrar el proveedor que estas buscando'}
                                                showButton={false}
                                                onClick={() => {
                                                }}
                                />
                            </Card> : <div/>
                    }
                </SkeletonLoader>
            )
        }

    </StyledContainer>)
};
