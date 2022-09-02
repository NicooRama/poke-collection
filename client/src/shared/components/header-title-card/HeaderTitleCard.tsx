import PropTypes from 'prop-types';

/** @jsxImportSource @emotion/react */

import {Text, IconButton, ConsusTheme, EditButton} from "@consus/react-ui-v2";
import {Badge} from "../badge/Badge";
import {faEdit} from "@fortawesome/free-regular-svg-icons";

const styles = (theme: ConsusTheme) => ({
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.xxs,
    '.title-name-container': {
        display: 'flex',
        alignItems: 'center',
        gap: theme.spacing.xs,
    },

    '.active-badge': {
        marginLeft: 'auto',
    }
});

interface Props {
    text: string;
    active: boolean;
    showEditButton?: boolean;
    showBadge?: boolean;
    onEditClick: () => void;
    className?: string;
}

export const HeaderTitleCard = ({
                                    text,
                                    active,
                                    showEditButton = true,
                                    showBadge = true,
                                    onEditClick,
                                    className = ""
                                }: Props) => {

    // @ts-ignore
    return (<div css={styles} className={className}>
        <div className={'title-name-container'}>
            <Text size={'lg'} tag={'h1'} weight="semiBold">
                {text}
            </Text>
            {
                showEditButton && <EditButton
                    circle
                    mini
                    color="warn.dark"
                    icon={faEdit}
                    onClick={onEditClick}
                    variant="secondary"
                />
            }
        </div>
        {
            showBadge && <Badge className={'active-badge'} color={active ? 'success.dark' : 'error.normal'}>
                {active ? 'ACTIVO' : 'INACTIVO'}
            </Badge>
        }
    </div>)
};

HeaderTitleCard.propTypes = {
    text: PropTypes.string.isRequired,
    active: PropTypes.bool,
    showEditButton: PropTypes.bool,
    showBadge: PropTypes.bool,
    onEditClick: PropTypes.func,
    className: PropTypes.string,
};
