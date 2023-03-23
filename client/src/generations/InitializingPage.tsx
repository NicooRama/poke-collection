/** @jsxImportSource @emotion/react */
import styled from '@emotion/styled';
import {Container, ProgressBar, Text} from '@consus/react-ui-v2';
import {useEffect, useState } from 'react';

const StyledContainer = styled(Container)`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.sm}px;
`

export const InitializingPage = () => {
    const [progress, setProgress] = useState(0);
    const secs = 5;

    useEffect(() => {
        const interval = setInterval(() => {
            setProgress((prevProgress) =>
                prevProgress >= 100 ? 100 : prevProgress + 1
            );
        }, secs * 10);

        setTimeout(() => {
            clearInterval(interval);
        }, secs * 1000);

        return () => {
            clearInterval(interval);
        };
    }, []);


    return (<StyledContainer>
        <Text size={'xlg'} weight={'semiBold'}>Iniciando colección</Text>
        <Text size={'md'}>Estamos iniciando tu colección por favor espera, este proceso puede tardar unos minutos</Text>
        <ProgressBar color={'primary.normal'} completed={progress}/>
    </StyledContainer>)
};
