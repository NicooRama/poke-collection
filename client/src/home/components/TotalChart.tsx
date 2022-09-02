/** @jsxImportSource @emotion/react */

import {ConsusTheme, Text, ThemeColorIndex} from '@consus/react-ui-v2';
import {Pokemon, Status} from "../pokemon.interface";
import {Cell, Pie, PieChart} from "recharts";
import {statusColorMap, statusStrongColorMap, statusStrongestColorMap, statusToDisplay} from "../pokemon.utils";
import {useTheme} from '@emotion/react';
import {getIn} from 'formik';
import styled from '@emotion/styled';

const Container = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`

const StyledText = styled(Text)<{color?: ThemeColorIndex}>`
    color: ${({theme, color}: any) => getIn(theme.colors, color)};
`

const Summary = styled.div`

`

interface Props {
    pokemons: Pokemon[];
    className?: string;
}

export const TotalChart = ({pokemons, className}: Props) => {
    const theme = useTheme() as ConsusTheme;

    const total = pokemons.length;
    const owned = pokemons.filter((pokemon) => pokemon.status === 'owned').length;
    const shipped = pokemons.filter((pokemon) => pokemon.status === 'shipped').length;
    const pending = pokemons.filter((pokemon) => pokemon.status === 'pending').length;

    const getColor = (status: Status) => {
        return getIn(theme.colors, statusStrongColorMap.get(status) as ThemeColorIndex)
    }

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
        }
    ]

    return (<Container>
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
        <Summary>
            <StyledText size={'xs'} color={statusStrongestColorMap.get('owned') as any}>{owned} conseguidos</StyledText>
            <StyledText size={'xs'} color={statusStrongestColorMap.get('shipped') as any}>{shipped} en camino</StyledText>
            <StyledText size={'xs'} color={statusStrongestColorMap.get('pending') as any}>{pending} faltantes</StyledText>
        </Summary>
    </Container>)
};
