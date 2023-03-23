/** @jsxImportSource @emotion/react */

import {Container, fontAwesomeToIcon, FormFrame, Text} from "@consus/react-ui-v2";
import styled from "@emotion/styled";
import {faCheckCircle} from "@fortawesome/free-regular-svg-icons";

const Content = styled.div`
display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.sm}px;
  .title, .message, .button-container {
    text-align: center;
  },
`

export const ContactPageSuccess = () => {
    return (<Container>
        <FormFrame icon={fontAwesomeToIcon(faCheckCircle)}
                   color={'success.dark'}>
            { /** @ts-ignore **/}
            <Content>
                <Text size={'lg'} weight={'semiBold'} className={'title'}>¡Exito!</Text>
                <Text className={'message'} size={'sm'}>
                    La consulta se ha enviado exitosamente
                </Text>
            </Content>
        </FormFrame>
    </Container>)
};
