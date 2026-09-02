import {Text, useTokenValue} from '@consus/react-ui';
import {Cell, Pie, PieChart} from "recharts";
import {Status, Summary} from "../../groups/group.interface";
import status from "../../shared/styles/status.module.css";
import styles from "./TotalChart.module.css";

interface Props {
    summary: Summary;
    className?: string;
}

export const TotalChart = ({summary, className}: Props) => {
    /*
     * Recharts pinta sobre SVG y necesita un color real, no un `var(--consus-*)`.
     * `useTokenValue` lee el valor computado del token y lo recalcula si cambia
     * el modo claro/oscuro, que es justamente el caso de uso para el que existe.
     */
    const colorByStatus: Record<Status, string> = {
        owned: useTokenValue('bg-success-solid'),
        shipped: useTokenValue('bg-warning-solid'),
        pending: useTokenValue('bg-danger-solid'),
        perfect: useTokenValue('bg-brand-solid'),
    };
    const totalColor = useTokenValue('fg-default');

    const {total, owned, shipped, pending, perfect} = {...summary};

    const data = [
        {value: owned, status: 'owned'},
        {value: shipped, status: 'shipped'},
        {value: pending, status: 'pending'},
        {value: perfect, status: 'perfect'},
    ];

    const legend: [Status, number, string][] = [
        ['owned', owned, 'conseguidos'],
        ['shipped', shipped, 'en camino'],
        ['pending', pending, 'faltantes'],
        ['perfect', perfect, 'perfectos'],
    ];

    return (<div className={`${styles.container} ${className || ''}`}>
        <PieChart width={100} height={100} className={'macro-graph'}>
            <Pie
                data={data}
                cx={"50%"}
                cy={"50%"}
                innerRadius={40}
                outerRadius={50}
                fill="#8884d8"
                paddingAngle={1}
                dataKey="value"
            >
                {
                    data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={colorByStatus[entry.status as Status]}/>
                    ))
                }
            </Pie>
            <text x={"50%"} y={"50%"} dy={8}
                  fill={totalColor} textAnchor="middle"
                  fontWeight={800}
            >{total}</text>
        </PieChart>
        <div>
            {
                legend.map(([key, value, label]) => (
                    <Text key={key}
                          className={`${status.status} ${styles.legendItem}`}
                          data-status={key}
                          size={'xs'}>{value} {label}</Text>
                ))
            }
        </div>
    </div>)
};
