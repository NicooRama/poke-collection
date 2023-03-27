/** @jsxImportSource @emotion/react */
import {
    Text,
    ButtonWrapper,
    Container,
    mobileMediaQuery,
    SkeletonLoader,
    LoaderWrapper,
    Button
} from '@consus/react-ui-v2';
import styled from '@emotion/styled';
import {useGenerations, useInitGeneration} from "../generation.hooks";
import {GenerationCard} from "../components/GenerationCard";
import {Generation} from "../generation.interface";
import {useState} from 'react';
import {useHistory} from 'react-router-dom';
import {CardsContainer, Content} from './SelectGenerationPage.layout';
import {GenerationCardSkeletons} from "./GenerationCardSkeletons";

interface Props {
}

const InitButton = styled(Button)`
  min-width: 200px;
  justify-self: right;
`

const StyledLoaderWrapper = styled(LoaderWrapper as any)`
  justify-self: right;
`

export const SelectGenerationPage = ({}: Props) => {
    const [generations, loading] = useGenerations();
    const [selectedGeneration, setSelectedGeneration] = useState<Generation | undefined>(undefined);
    const [initGeneration, initing] = useInitGeneration();
    const history = useHistory();

    const handleInitGeneration = () => {
        initGeneration(selectedGeneration?.number);
        history.push("/inicializar/iniciando");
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
            <StyledLoaderWrapper loading={initing}>
                <InitButton onClick={handleInitGeneration} disabled={!selectedGeneration}>Iniciar</InitButton>
            </StyledLoaderWrapper>
        </Content>
    </Container>)
};
