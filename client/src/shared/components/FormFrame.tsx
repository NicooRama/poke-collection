import PropTypes from 'prop-types';
import {Card, ConsusTheme, Icon} from "@consus/react-ui-v2";
import {ThemeColorIndex} from "@consus/react-ui-v2";
import { getIn } from 'formik';

/** @jsxImportSource @emotion/react */

const styles = (color: ThemeColorIndex) => (theme: ConsusTheme) => ({
    position: 'relative',
    paddingTop: 40,

    '.form-frame-card': {
        width: 'auto',
        maxWidth: 425,
        display: 'block',
        margin: '0 auto',
        paddingTop: 30 + theme.spacing.md,
    },

    '.circle-icon': {
        display: 'flex',
        zIndex: 1,
        justifyContent: 'center',
        border: theme.border,
        borderRadius: 80,
        position: 'absolute',
        top: 0,
        left: 'calc(50% - 40px)',
        backgroundColor: 'white',
        height: 80,
        width: 80,
        minWidth: 80,
        svg: {
            alignSelf: 'center',
            path: {
                fill: getIn(theme.colors, color)
            }
        }
    },
});

interface FormFrameProps {
    icon: { viewBox: string; path: string },
    children: any,
    className?: string;
    color?: ThemeColorIndex;
}

export const FormFrame = ({
                              icon,
                              color = 'primary.normal',
                              children,
                              className = ""
                          }: FormFrameProps) => {
    // @ts-ignore
    return (<div css={styles(color)} className={className}>
        <div className={'circle-icon'}>
            <Icon data-testid={'icon'} icon={icon} height={40} width={40}/>
        </div>
        <Card className={'form-frame-card'}>
            {children}
        </Card>
    </div>)
};

FormFrame.propTypes = {
    children: PropTypes.node.isRequired,
    icon: PropTypes.object.isRequired,
    color: PropTypes.string,
    className: PropTypes.string,
};
