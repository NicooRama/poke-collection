import React from 'react';


import styled from 'styled-components';
import {Text, Container, Card, mobileMediaQuery} from "@consus/react-ui";

const StyledContainer = styled(Container)`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.md}px;
    flex-direction: column;
`

export interface PokemonGoHomeProps {
    "data-testid"?: string;
}

const Content = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    grid-auto-rows: 200px;
    gap: ${({theme}: any) => theme.spacing.md}px;
    
    ${mobileMediaQuery} {
        grid-auto-rows: 100px;
    }
`

const RecommendedSiteCard = styled(Card)`
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    height: auto;
    width: 100%;
    text-align: center;
    gap: ${({theme}: any) => theme.spacing.xs}px;
    
    p {
        text-align: center;
    }
    
    img {
        width: 32px;
        height: 32px;
    }
`

const A = styled.a`
    display: flex;
    text-decoration: none;
    &:hover {
        text-decoration: underline;
    }
`

const recommendedSites = [
    {
        name: "Leek Duck",
        url: "https://leekduck.com/",
        image: 'https://leekduck.com/assets/img/favicon/favicon-32x32.png'
    },
    {
        name: "PvPoke",
        url: "https://pvpoke.com/rankings/all/1500/overall/",
        image: 'https://pvpoke.com/img/themes/sunflower/favicon.png'
    },
    {
        name: "Pokemon Go Hub",
        url: "https://pokemongohub.net/",
        image: 'https://pokemongohub.net/wp-content/uploads/2020/11/cropped-favicon-g0-hub-32x32.png'
    },
    {
        name: "Pokebattler",
        url: "https://www.pokebattler.com/",
        image: 'https://www.pokebattler.com/favicon-16x16.png'
    },
    {
        name: "Gamepress",
        url: "https://gamepress.gg/pokemongo",
        image: 'https://gamepress.gg/pokemongo/sites/pokemongo/files/pogo-favicon.png'
    },
]

export const RecommendedSitesPage = ({...props}: PokemonGoHomeProps) => {
    return (<StyledContainer data-testid={"pokemon-go-home"}
                             {...props}>
        <Text size={'lg'}>Sitios recomendados</Text>
        <Content>
            {
                recommendedSites.map((site) =>
                    <A href={site.url} target={"_blank"}>
                        <RecommendedSiteCard>
                            <img src={site.image} alt={site.name}/>
                            <Text>{site.name}</Text>
                        </RecommendedSiteCard>
                    </A>
                )
            }
        </Content>
    </StyledContainer>)
};
