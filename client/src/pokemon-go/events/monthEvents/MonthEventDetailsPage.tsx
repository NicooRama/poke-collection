
import styled from 'styled-components';
import {useParams} from "react-router-dom";
import {useSelectedMonthEvent } from "./monthEvent.hooks";
import {Container} from "@consus/react-ui";

const Content = styled.div`

`

export const MonthEventDetailsPage = () => {
    const {id} = useParams<{ id: string }>();
    const [monthEvent] = useSelectedMonthEvent(id);

    if (!monthEvent) return <div></div>;

    return (<Container>
        <Content>
        </Content>
    </Container>)
};
