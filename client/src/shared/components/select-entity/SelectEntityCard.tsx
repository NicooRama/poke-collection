import PropTypes from 'prop-types';

/** @jsxImportSource @emotion/react */

import {Card, mobileMediaQuery, Text} from "@consus/react-ui-v2";

const styles = () => ({
    '&.select-entity-card': {
        display: 'flex',
        height: 200,
        [mobileMediaQuery]: {
            height: 'fill-available',
        }
    },

    '.select-description': {
        margin: 'auto'
    }
});

interface Props {
    text: string;
    className?: string;
}

export const SelectEntityCard = ({className = "", text}: Props) => {
    return (<Card css={styles} className={`select-entity-card ${className}`}>
        <Text size={'md'} className={'select-description'} color={'fade'}>
            {text}
        </Text>
    </Card>)
};

SelectEntityCard.propTypes = {
    text: PropTypes.string.isRequired,
    className: PropTypes.string,
};
