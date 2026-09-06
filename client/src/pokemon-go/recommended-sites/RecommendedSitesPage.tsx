import React from 'react';
import {Text, Card} from "@consus/react-ui";
import {Container} from "../../lib/@consus/react-ui/legacy";
import styles from './RecommendedSitesPage.module.css';
import {cx} from '../../shared/styles/cx';

export interface PokemonGoHomeProps {
    "data-testid"?: string;
}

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
    return (<Container data-testid={"pokemon-go-home"}
                             {...props} className={cx(styles.styledContainer, (props as {className?: string}).className)}>
        <Text size={'lg'}>Sitios recomendados</Text>
        <div className={styles.content}>
            {
                recommendedSites.map((site) =>
                    <a className={styles.a} href={site.url} target={"_blank"}>
                        <Card className={styles.recommendedSiteCard}>
                            <img src={site.image} alt={site.name}/>
                            <Text>{site.name}</Text>
                        </Card>
                    </a>
                )
            }
        </div>
    </Container>)
};
