import {Card, SkeletonSquare, Text, mobileMediaQuery} from "@consus/react-ui";
import styled from "styled-components";
import {TotalChart} from "./TotalChart";
import {DonationButton} from "../../shared/components/donation-button/DonationButton";
import {Summary} from "../../groups/group.interface";

const HeaderCard = styled(Card)`
  display: flex;
  align-items: center;
  gap: ${({theme}: any) => theme.spacing.lg}px;
  flex-wrap: wrap;
  box-shadow: none;

  ${mobileMediaQuery} {
    justify-content: center;
  }
`

const Stats = styled.div`
  display: grid;
  grid-template-columns: repeat(2, auto);
  gap: ${({theme}: any) => theme.spacing.xs}px ${({theme}: any) => theme.spacing.lg}px;
`

const Stat = styled.div`
  display: flex;
  align-items: baseline;
  gap: ${({theme}: any) => theme.spacing.xxs}px;
`

const StatValue = styled(Text)`
  font-weight: ${({theme}: any) => theme.font.weight.bold};
`

const Spacer = styled.div`
  margin-left: auto;

  ${mobileMediaQuery} {
    margin-left: 0;
  }
`

interface Props {
    summary: Summary;
    loading: boolean;
}

export const SummaryHeader = ({summary, loading}: Props) => {
    if (loading) {
        return <SkeletonSquare width={'100%'} height={'110px'}/>;
    }

    const stats = [
        {label: 'Originales', value: summary.isOriginal || 0},
        {label: 'Bootlegs', value: summary.isBootLeg || 0},
        {label: 'Vintage', value: summary.isVintage || 0},
        {label: 'Con caja', value: summary.withBox || 0},
    ];

    return (<HeaderCard>
        <TotalChart summary={summary}/>
        <Stats>
            {
                stats.map((stat) => (
                    <Stat key={stat.label}>
                        <StatValue size={'md'}>{stat.value}</StatValue>
                        <Text size={'xs'} color={'fade'}>{stat.label}</Text>
                    </Stat>
                ))
            }
        </Stats>
        <Spacer>
            <DonationButton/>
        </Spacer>
    </HeaderCard>)
};
