import { css } from "styled-components";

export const makeFormInputInline = css`
    display: grid;
    grid-template-columns: 90px 1fr;
    gap: ${({theme}: any) => theme.spacing.sm}px;
    align-items: center;

    label.form-label {
        margin: 0;
    }

    & > div {
        width: 100%;
    }
`