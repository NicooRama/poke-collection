import {Text} from '@consus/react-ui-v2';
import styled from '@emotion/styled';
import { getIn } from 'formik';
import {statusStrongestColorMap, statusToDisplay} from "../pokemon.utils";

/** @jsxImportSource @emotion/react */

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
