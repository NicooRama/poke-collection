import {Text} from "@consus/react-ui";
import styled from "styled-components";

export const PokemonId = styled(Text).attrs({size: 'xxs'})`
    position: absolute;
    top: 4px;
    right: 4px;
    color: ${({theme}: any) => theme.colors.gray.darkest};
`
