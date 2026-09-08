import {useEffect, useState} from 'react';
import {Card, Heading, PageContainer, ProgressBar, Text} from '@consus/react-ui';
import styles from './InitializingPage.module.css';

const SECONDS = 5;

/**
 * Mientras el backend arma la colección inicial.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · El título es un `<h1>`; era un `Text size="xlg"`.
 * · El contenido está centrado en una tarjeta. Era una grilla pegada al margen
 *   izquierdo de una pantalla vacía, y la barra de progreso quedaba de punta a
 *   punta del monitor.
 * · La barra tiene rótulo accesible. Sin él, un lector anuncia un progreso sin
 *   decir de qué, y el porcentaje no estaba en texto en ningún lado.
 */
export const InitializingPage = () => {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const interval = setInterval(
            () => setProgress((previous) => (previous >= 100 ? 100 : previous + 1)),
            SECONDS * 10);

        const timeout = setTimeout(() => clearInterval(interval), SECONDS * 1000);

        return () => {
            clearInterval(interval);
            /* El timeout también se limpia: si la pantalla se desmonta antes de
               los 5 segundos, quedaba corriendo apuntando a un componente muerto. */
            clearTimeout(timeout);
        };
    }, []);

    return (
        <PageContainer className={styles.page}>
            <Card as={'section'} className={styles.card}>
                <Heading level={1} size={'md'}>Iniciando colección</Heading>
                <Text size={'sm'} color={'muted'}>
                    Estamos armando tu colección. Puede tardar unos minutos: no cierres la pestaña.
                </Text>
                <ProgressBar intent={'brand'} completed={progress} label={'Progreso de la inicialización'}/>
                <Text size={'xs'} color={'fade'}>{progress}%</Text>
            </Card>
        </PageContainer>
    );
};
