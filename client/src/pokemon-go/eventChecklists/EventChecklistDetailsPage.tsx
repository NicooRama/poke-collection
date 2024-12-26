
import styled from 'styled-components';
import {useParams} from "react-router-dom";
import {useSelectedEventChecklist } from "./eventChecklist.hooks";
import {Container} from "@consus/react-ui";

const Content = styled.div`

`

export const EventChecklistDetailsPage = () => {
    const {id} = useParams<{ id: string }>();
    const [eventChecklist] = useSelectedEventChecklist(id);

    if (!eventChecklist) return <div></div>;

    return (<Container>
        <Content>
        </Content>
    </Container>)
};
