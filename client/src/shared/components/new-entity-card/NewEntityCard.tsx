import {Card, ConsusTheme, PlusButton, Text} from "@consus/react-ui-v2";
import styled from "@emotion/styled";

/** @jsxImportSource @emotion/react */

const styles = (theme: ConsusTheme) => (
    {
        display: 'grid',
        gridTemplateColumns: '1fr',
        gridGap: theme.spacing.xs,
        textAlign: 'center',
        justifyItems: 'center',
        p: {
            color: theme.colors.typographic.fade,
        },
        button: {
            // backgroundColor: theme.colors.disabled,
            width: 'fit-content'
        },
    }
)

//TODO: Cambiar en libreria
const StyledPlusButton = styled(PlusButton)`
    &.circle {
      padding: ${({theme}: any) => `${theme.spacing.sm - 1}px ${theme.spacing.sm}px`}
    }
  `

interface Props {
    description: string;
    onClick: () => void;
    className?: string;
    [props: string]: any;
}

export const NewEntityCard = ({description, onClick, className = "", ...props}: Props) => {
    return (<Card className={className} {...props}>
        {/** @ts-ignore **/}
        <div css={styles}>
            <Text size={'sm'}> {description} </Text>
            <StyledPlusButton circle type="button" variant={'secondary'} onClick={onClick} />
        </div>
    </Card>)
};
