/** @jsxImportSource @emotion/react */

import {Card, Container, List, mobileMediaQuery} from "@consus/react-ui-v2";
import styled from "@emotion/styled";
import {useEffect, useState} from "react";
import {getProviders, removeProvider, saveProvider, updateProvider} from "../core/pokemon.service";
import {NewEntityCard} from "../shared/components/new-entity-card/NewEntityCard";
import {SelectEntityCard} from "../shared/components/select-entity/SelectEntityCard";
import {Provider} from "./provider.interface";
import {ProviderCard} from "./components/ProviderCard";
import {ProviderForm} from "./components/ProviderForm";
import {ProviderDetails} from "./components/ProviderDetails";

const StyledContainer = styled(Container)`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  
  ${mobileMediaQuery} {
    grid-template-columns: 1fr;
  }
`

interface Props {
    initialShowForm: boolean;
}

const StyledNewEntityCard = styled(NewEntityCard)`
  width: fill-available;
`

export const ProvidersPage = ({initialShowForm = false}: Props) => {
    const [providers, setProviders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeProvider, setActiveProvider] = useState<Provider | undefined>(undefined);
    const [providerToEdit, setProviderToEdit] = useState<Provider | undefined>(undefined);
    const [showForm, setShowForm] = useState(initialShowForm);

    useEffect(() => {
        loadProviders();
    }, [])

    const loadProviders = () => {
        setLoading(true)
        getProviders().then((providers) => {
            setProviders([{type: 'form'}, ...providers]);
        }).finally(() => setLoading(false));
    }

    const handleSubmitForm = async (values: any) => {
        if (!providerToEdit) {
            await saveProvider(values);
        } else {
            await updateProvider(values);
        }
        reloadPage();
    }

    const reloadPage = () => {
        cleanPage();
        loadProviders();
    }

    const cleanPage = () => {
        setActiveProvider(undefined);
        setProviderToEdit(undefined);
        setShowForm(false);
    }

    const handleRemoveProvider = async (provider: Provider) => {
        const response = await removeProvider(provider);
        if (!response) {
            return;
        }
        reloadPage();
    }

    const switchToForm = () => {
        setShowForm(false);
        setProviderToEdit(undefined);
        setActiveProvider(undefined);
        //FIXME: re villa pero funciona
        setTimeout(() => {
            setShowForm(true);
        }, 0)
    }

    const showProviderDetails = (provider: Provider) => {
        setActiveProvider(provider);
        setShowForm(false);
    }

    const handleShowEditForm = () => {
        setProviderToEdit(activeProvider);
        setShowForm(true);
    }

    return (<StyledContainer>
        <List items={providers}
              activeItem={activeProvider}
              loading={loading}
              paginated={true}
              paginationProps={{
                  hideOnSinglePage: true,
              }}
              render={((provider: any, active: boolean) => {
                  return (provider.type === 'form') ?
                      <StyledNewEntityCard description={'Crear un nuevo proveedor'}
                                           onClick={switchToForm}/> :
                      <ProviderCard
                          provider={provider}
                          onClick={() => showProviderDetails(provider)}
                          active={active}
                          onClickRemove={() => handleRemoveProvider(provider)}/>
              }) as any}
        />
        {
            !showForm && !activeProvider && <SelectEntityCard text={"Seleccioná un proveedor"}/>
        }
        {
            showForm ? <Card>
                <ProviderForm provider={providerToEdit} onSubmit={handleSubmitForm}/>
            </Card> : (
                activeProvider ? <Card>
                    <ProviderDetails provider={activeProvider} onEditClick={handleShowEditForm}/>
                </Card> : <div/>
            )
        }

    </StyledContainer>)
};
