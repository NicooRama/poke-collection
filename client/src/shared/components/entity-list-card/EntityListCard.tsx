import PropTypes from 'prop-types';

/** @jsxImportSource @emotion/react */
import {ConfirmationPopoverButton, ConsusTheme, IconButton, ListCard, mobileMediaQuery} from "@consus/react-ui-v2";
import {faTrashAlt} from "@fortawesome/free-regular-svg-icons";

const styles = (theme: ConsusTheme) => ({
    cursor: 'pointer',

    '&:hover': {
        '.entity-card-content': {
            '.confirmation-popover': {
                '.entity-delete-button': {
                    visibility: 'visible',
                    opacity: 1,
                }
            },
        }
    },

    '.entity-card-content': {
        minHeight: 38, //para que no se distorcione cuando muestra el trash
        display: 'flex',
        alignItems: 'center',
        gap: theme.spacing.sm,

        '.confirmation-popover': {
            marginLeft: 'auto',

            '.entity-delete-button': {
                height: 'fit-content',
                visibility: 'hidden',
                opacity: 0,
                transition: 'visibility 0s, opacity 0.4s linear',
                '&.circle': {
                    paddingTop: theme.spacing.sm - 1,
                    paddingBottom: theme.spacing.sm - 1,
                    paddingLeft: theme.spacing.sm,
                    paddingRight: theme.spacing.sm,
                },

                '&:focus': {
                    visibility: 'visible',
                    opacity: 1,
                },

                [mobileMediaQuery]: {
                    visibility: 'visible',
                    opacity: 1,
                },
            }
        }
    }
});

interface Props {
    children: any;
    confirmationRemoveMessage?: string;
    onClickRemove?: (event: any) => void;
    className?: string;

    [props: string]: any;
}

export const EntityListCard = ({
                                   children,
                                   confirmationRemoveMessage = '¿Estas seguro que queres eliminar?',
                                   onClickRemove,
                                   className = "",
                                   ...props
                               }: Props) => {

    const handleRemove = async (event: any) => {
        !!onClickRemove && await onClickRemove(event);
    }

    // @ts-ignore
    return (<ListCard css={styles} className={className} {...props}>
        <div className={'entity-card-content'}>
            <div>
                {children}
            </div>
            {
                !!onClickRemove && <ConfirmationPopoverButton message={confirmationRemoveMessage}
                                                              onAccept={handleRemove as any}
                                                              className={'confirmation-popover'}
                >
                    {
                        ({onClick}) => <IconButton
                            circle
                            color="error.normal"
                            icon={faTrashAlt}
                            onClick={onClick}
                            variant="secondary"
                            className={'entity-delete-button'}
                        />
                    }
                </ConfirmationPopoverButton>
            }
        </div>
    </ListCard>)
};

EntityListCard.propTypes = {
    className: PropTypes.string,
    children: PropTypes.node.isRequired,
    onClickRemove: PropTypes.func,
};
