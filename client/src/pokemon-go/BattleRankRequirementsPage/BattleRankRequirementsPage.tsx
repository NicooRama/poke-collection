import React from 'react';


import styled, {css} from 'styled-components';
import {Text, Container, Card, mobileMediaQuery} from "@consus/react-ui";

const StyledContainer = styled(Container)`
    display: flex;
    gap: ${({theme}: any) => theme.spacing.md}px;
    flex-direction: column;
`

const RankRequirementCard = styled(Card)`
    padding: ${({theme}: any) => theme.spacing.xs}px;
    display: flex;
    gap: ${({theme}: any) => theme.spacing.md}px;
    align-items: center;

    img {
        width: 50px;
        height: auto;
    }
`

const RankImage = styled.div`
    position: relative;
`

const RankText = styled(Text)`
    position: absolute;
    top: 6px;
    left: 16px;
    color: white;
    width: 18px;
    text-align: center;
`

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
    return (<StyledContainer data-testid={"battle-rank-requirements-page"}
                             {...props}>
        <Text size={'lg'}>Requisitos para subir de rango</Text>
        {
            requirements.map((requirement) =>
                <RankRequirementCard key={requirement.rank}>
                    <RankImage>
                        <img src={requirement.image} alt={`Rango ${requirement.rank}`}/>
                        <RankText weight={'semiBold'}>{requirement.rank}</RankText>
                    </RankImage>
                    <Text>{requirement.requirement}</Text>
                </RankRequirementCard>
            )
        }
    </StyledContainer>)
};
