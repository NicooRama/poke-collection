import {Text} from '@consus/react-ui';
import styled from 'styled-components';
import { getIn } from 'formik';
import {statusStrongestColorMap, statusToDisplay} from "../pokemon.utils";



const StyledText = styled(Text)`
    &.status-text{
      color: ${({theme, color}: any) => getIn(theme.colors, color)};
    }
`

export const StatusText = ({status, ...props}: any) => {
    return (
        <StyledText className={'status-text'} size={'sm'} weight={'bold'} color={statusStrongestColorMap.get(status) as any} {...props}>{statusToDisplay(status)}</StyledText>
    )
};
