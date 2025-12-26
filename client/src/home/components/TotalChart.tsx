import {ConsusTheme, Text, ThemeColorIndex} from '@consus/react-ui';
import {Cell, Pie, PieChart} from "recharts";
import {statusNormalColorMap, statusStrongestColorMap} from "../pokemon.utils";
import styled, {useTheme} from 'styled-components';
import {getIn} from 'formik';
import {Status, Summary} from "../../groups/group.interface";

const Container = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`

const StyledText = styled(Text)<{color?: ThemeColorIndex}>`
    color: ${({theme, color}: any) => getIn(theme.colors, color)};
`

interface Props {
    summary: Summary;
    className?: string;
}

export const TotalChart = ({summary, className}: Props) => {
    const theme = useTheme() as ConsusTheme;

    const getColor = (status: Status) => {
        return getIn(theme.colors, statusNormalColorMap.get(status) as ThemeColorIndex)
    }

    const {total, owned, shipped, pending, perfect} = {...summary};

    const data = [
        {
            value: owned,
            status: 'owned'
        },
        {
            value: shipped,
            status: 'shipped'
        },
        {
            value: pending,
            status: 'pending'
        },
        {
            value: perfect,
            status: 'perfect'
        }
    ]

    return (<Container className={className}>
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
                    data.map((entry, index) => <Cell key={`cell-${index}`} fill={getColor(entry.status as Status)}/>)
                }
            </Pie>
            <text x={"50%"} y={"50%"} dy={8}
                  fill={"black"} textAnchor="middle"
                  fontWeight={800}
            >{total}</text>
        </PieChart>
        <div>
            <StyledText size={'xs'} color={statusStrongestColorMap.get('owned') as any}>{owned} conseguidos</StyledText>
            <StyledText size={'xs'} color={statusStrongestColorMap.get('shipped') as any}>{shipped} en camino</StyledText>
            <StyledText size={'xs'} color={statusStrongestColorMap.get('pending') as any}>{pending} faltantes</StyledText>
            <StyledText size={'xs'} color={statusStrongestColorMap.get('perfect') as any}>{perfect} perfectos</StyledText>
        </div>
    </Container>)
};
