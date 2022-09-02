/** @jsxImportSource @emotion/react */
import {ConsusTheme, Text, ThemeColorIndex} from "@consus/react-ui-v2";
import {getIn} from "formik";

const styles = (color: ThemeColorIndex, border: ThemeColorIndex, textColor: ThemeColorIndex) => (theme: ConsusTheme) => ({
    width: 'fit-content',
    padding: `${theme.spacing.xxs}px ${theme.spacing.xs}px`,
    borderRadius: 10,
    backgroundColor: getIn(theme.colors, color),
    border: `1px solid ${getIn(theme.colors, border)}`,
    display: 'flex',
    alignItems: 'center',
    p: {
        color: textColor ? getIn(theme.colors, textColor) : 'white',
    },
});

//TODO: feedback de color con polish (agregar porcentajes en theme)
interface Props {
    children: any;
    onClick?: (event?: Event) => void;
    color: ThemeColorIndex;
    border?: ThemeColorIndex;
    textColor?: ThemeColorIndex;
    className?: string;
}

export const Badge = ({
                          children,
                          onClick = () => {
                          },
                          color,
                          border = color,
                          textColor,
                          className = "",
                          ...props
                      }: Props) => {
    // @ts-ignore
    return (<div css={styles(color)} onClick={onClick} className={className}>
        <Text {...props} size={'xxs'}>
            {children}
        </Text>
    </div>)
};
