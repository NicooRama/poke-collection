import {Card, SkeletonSquare, Text} from "@consus/react-ui";
import {TotalChart} from "./TotalChart";
import {DonationButton} from "../../shared/components/donation-button/DonationButton";
import {Summary} from "../../groups/group.interface";
import styles from "./SummaryHeader.module.css";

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

    return (<Card className={styles.headerCard}>
        <TotalChart summary={summary}/>
        <div className={styles.stats}>
            {
                stats.map((stat) => (
                    <div className={styles.stat} key={stat.label}>
                        <Text className={styles.statValue} size={'md'}>{stat.value}</Text>
                        <Text size={'xs'} color={'fade'}>{stat.label}</Text>
                    </div>
                ))
            }
        </div>
        <div className={styles.spacer}>
            <DonationButton/>
        </div>
    </Card>)
};
