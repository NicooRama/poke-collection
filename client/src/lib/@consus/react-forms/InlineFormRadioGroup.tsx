import styled from "styled-components";
import { makeFormInputInline } from "./formStyles";
import {FormRadioGroup} from "@consus/react-forms";

export const InlineFormRadioGroup = styled(FormRadioGroup)`
    ${makeFormInputInline}
`
