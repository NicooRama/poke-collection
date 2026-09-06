import {Button, ButtonWrapper, LoaderWrapper, SkeletonLoader, Text} from "@consus/react-ui";
import {Container} from "../../lib/@consus/react-ui/legacy";
import {useGenerations, useInitGeneration} from "../generation.hooks";
import {GenerationCard} from "../components/GenerationCard";
import {Generation} from "../generation.interface";
import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {CardsContainer, Content} from './SelectGenerationPage.layout';
import {GenerationCardSkeletons} from "./GenerationCardSkeletons";
import styles from "./SelectGenerationPage.module.css";

export const SelectGenerationPage = () => {
    const [generations, loading] = useGenerations();
    const [selectedGeneration, setSelectedGeneration] = useState<Generation | undefined>(undefined);
    const [initGeneration, initing] = useInitGeneration();
    const navigate = useNavigate();

    const handleInitGeneration = () => {
        initGeneration(selectedGeneration?.number);
        navigate("/inicializar/iniciando");
    }

    return (<Container>
        <Content>
            <Text size={'xlg'} weight={'semiBold'}>Inicia tu colección</Text>
            <Text size={'md'}>
                Seleccioná hasta que generación querés coleccionar (NO PODRÁS cambiarlo mas adelante).
            </Text>
            <CardsContainer>
                <SkeletonLoader skeleton={<GenerationCardSkeletons/>} loading={loading}>
                    {
                        generations.map((generation: Generation) => <ButtonWrapper
                            onClick={() => setSelectedGeneration(generation)}>
                            <GenerationCard key={generation._id} generation={generation}
                                            active={selectedGeneration === generation}/>
                        </ButtonWrapper>)
                    }
                </SkeletonLoader>
            </CardsContainer>
            <LoaderWrapper className={styles.loaderWrapper} loading={initing}>
                <Button className={styles.initButton} onClick={handleInitGeneration} disabled={!selectedGeneration}>Iniciar</Button>
            </LoaderWrapper>
        </Content>
    </Container>)
};
