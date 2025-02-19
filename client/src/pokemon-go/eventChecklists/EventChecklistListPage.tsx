import {useEventChecklists} from "./eventChecklist.hooks";
import {EventChecklist} from "./eventChecklist.interface";
import {Card, Container, NewEntityCard, SkeletonLoader, Text, EditButton} from '@consus/react-ui';
import {Link} from "react-router-dom";
import {history} from "../../shared/history";
import styled from "styled-components";
import {useIsAdmin} from "../../authentication/role/role.hooks";

const CollectionCardsContainer = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 300px));
    grid-template-rows: repeat(auto-fill, 150px);
    gap: ${({theme}: any) => theme.spacing.sm}px;
    justify-content: center;
    position: relative;

    & > div {
        height: auto;
        display: flex;
        gap: ${({theme}: any) => theme.spacing.xxs}px;
        flex-direction: column;
        place-items: center;
        place-content: center;
    }
`

const CollectionCardContainer = styled(Card)`
    padding: 0;

    &:hover {
        cursor: pointer;
        background-color: ${({theme}: any) => theme.colors.primary.light};

        .interactive-buttons-panel {
            opacity: 1;

            svg {
                display: flex;
            }
        }
    }
`

const ButtonsPanel = styled.div`
    position: absolute;
    top: 12px;
    right: 12px;
`

const StyledLink = styled(Link)`
    height: 100%;
    width: 100%;
    text-decoration: none;
    display: flex;

    flex-direction: column;
    place-items: center;
    justify-content: center;
    transition-duration: 0.3s;
`

export const EventChecklistListPage = () => {
    const [eventChecklists, loadingEventChecklists] = useEventChecklists();
    const loading = loadingEventChecklists;
    const [isAdmin] = useIsAdmin();

    return (<Container>
        <CollectionCardsContainer>
            <SkeletonLoader loading={loading} skeleton={<div/>}>
                {
                    eventChecklists.map((eventChecklist: EventChecklist) => (
                        <CollectionCardContainer key={eventChecklist.name}>
                            <StyledLink to={`/go/event-checklist/${eventChecklist._id}`}>
                                <Text size={'sm'} weight={'semiBold'}>{eventChecklist.name}</Text>
                            </StyledLink>
                            {
                                isAdmin &&
                                <ButtonsPanel>
                                    <StyledLink to={`/go/event-checklist/${eventChecklist._id}/editar`}>
                                        <EditButton onClick={() => {
                                        }} mini/>
                                    </StyledLink>
                                </ButtonsPanel>
                            }
                        </CollectionCardContainer>
                    ))
                }
            </SkeletonLoader>
            <NewEntityCard description={'Crear nueva lista'} onClick={() => history.push(`/go/event-checklist/nuevo`)}/>
        </CollectionCardsContainer>
    </Container>)
};
