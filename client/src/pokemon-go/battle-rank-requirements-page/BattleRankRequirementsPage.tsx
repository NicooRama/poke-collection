import React from 'react';
import {Text, Container, Card} from '@consus/react-ui';
import styles from './BattleRankRequirementsPage.module.css';
import {cx} from '../../shared/styles/cx';

export interface BattleRankRequirementsPageProps {
    "data-testid"?: string;
}

const requirements = [
    {
        rank: 1,
        requirement: 'Jugar 5 combates',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_0.png',
    },
    {
        rank: 2,
        requirement: 'Jugar 5 combates',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_0.png',
    },
    {
        rank: 3,
        requirement: 'Jugar 5 combates',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_0.png',
    },
    {
        rank: 4,
        requirement: 'Jugar 5 combates',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_0.png',
    },
    {
        rank: 5,
        requirement: 'Jugar 5 combates',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_0.png',
    },
    {
        rank: 6,
        requirement: 'Ganar un combate',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_1.png',
    },
    {
        rank: 7,
        requirement: 'Ganar un combate',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_1.png',
    },
    {
        rank: 8,
        requirement: 'Ganar un combate',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_1.png',
    },
    {
        rank: 9,
        requirement: 'Ganar un combate',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_1.png',
    },
    {
        rank: 10,
        requirement: 'Ganar un combate',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_1.png',
    },
    {
        rank: 11,
        requirement: 'Ganar 5 combates',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_2.png',
    },
    {
        rank: 12,
        requirement: 'Ganar 6 combates',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_2.png',
    },
    {
        rank: 13,
        requirement: 'Ganar 7 combates',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_2.png',
    },
    {
        rank: 14,
        requirement: 'Ganar 8 combates',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_2.png',
    },
    {
        rank: 15,
        requirement: 'Jugar 5 combates',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_2.png',
    },
    {
        rank: 16,
        requirement: 'Ganar 10 combates',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_3.png',
    },
    {
        rank: 17,
        requirement: 'Ganar 15 combates',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_3.png',
    },
    {
        rank: 18,
        requirement: 'Ganar 20 combates',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_3.png',
    },
    {
        rank: 19,
        requirement: 'Jugar 5 combates',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_3.png',
    },
    {
        rank: 20,
        requirement: 'Alcanzar la clasificación 2000',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_3.png',
    },
    {
        rank: 21,
        requirement: 'Alcanzar la clasificación 2500',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_3.png',
    },
    {
        rank: 22,
        requirement: 'Alcanzar la clasificación 2750',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_3.png',
    },
    {
        rank: 23,
        requirement: 'Alcanzar la clasificación 3000',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_3.png',
    },
    {
        rank: 24,
        requirement: 'Rango maximo',
        image: '/poke-collection/assets/go/pvp/ranks/combat_rank_3.png',
    }
];

export const BattleRankRequirementsPage = ({...props}: BattleRankRequirementsPageProps) => {
    return (<Container data-testid={"battle-rank-requirements-page"}
                             {...props} className={cx(styles.styledContainer, (props as {className?: string}).className)}>
        <Text size={'lg'}>Requisitos para subir de rango</Text>
        {
            requirements.map((requirement) =>
                <Card className={styles.rankRequirementCard} key={requirement.rank}>
                    <div className={styles.rankImage}>
                        <img src={requirement.image} alt={`Rango ${requirement.rank}`}/>
                        <Text className={styles.rankText} weight={'semiBold'}>{requirement.rank}</Text>
                    </div>
                    <Text>{requirement.requirement}</Text>
                </Card>
            )
        }
    </Container>)
};
