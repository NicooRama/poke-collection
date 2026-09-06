
import {ProgressBar, Text} from "@consus/react-ui";
import {Container} from "../lib/@consus/react-ui/legacy";
import {useEffect, useState } from 'react';
import styles from './InitializingPage.module.css';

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
    return (<Container className={styles.styledContainer}>
        <Text size={'xlg'} weight={'semiBold'}>Iniciando colección</Text>
        <Text size={'md'}>Estamos iniciando tu colección por favor espera, este proceso puede tardar unos minutos</Text>
        <ProgressBar intent={'brand'} completed={progress}/>
    </Container>)
};
