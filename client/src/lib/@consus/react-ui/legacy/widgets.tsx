import {ComponentPropsWithoutRef, ReactElement, ReactNode, useState} from 'react';
import {Link} from 'react-router-dom';
import {
    Badge,
    Button,
    Card,
    ConfirmationPopoverButton,
    ConsusRender,
    EditButton,
    IconButton,
    Loader,
    Text,
} from '@consus/react-ui';
import {faEdit, faMinus} from '@fortawesome/free-solid-svg-icons';
import {faTimesCircle, faTrashAlt, faEdit as faEditRegular} from '@fortawesome/free-regular-svg-icons';
import {cx} from '../../../../shared/styles/cx';
import styles from './legacy.module.css';

/** Un `ConsusRender` (clave o función) resuelto a función de render. */
function display<T>(render: ConsusRender<T> | undefined): (item: T) => ReactNode {
    if (typeof render === 'function') return render;
    if (typeof render === 'string') return (item: T) => (item as Record<string, ReactNode>)[render];
    return (item: T) => item as ReactNode;
}

/* --- SimpleTable --------------------------------------------------------- */

export interface SimpleTableHeader {
    title: string;
}

export interface SimpleTableProps extends ComponentPropsWithoutRef<'div'> {
    headers: SimpleTableHeader[];
    children: ReactElement;
}

export const SimpleTable = ({headers, children, className, ...props}: SimpleTableProps) => (
    <div className={cx(styles.tableContainer, className)} {...props}>
        <table>
            <thead>
            <tr>
                {headers.map((header, index) => (
                    <th key={index}><Text size={'xs'}>{header.title}</Text></th>
                ))}
            </tr>
            </thead>
            {children}
        </table>
    </div>
);

/* --- SelectEntityCard ---------------------------------------------------- */

export interface SelectEntityCardProps extends ComponentPropsWithoutRef<'div'> {
    text: string;
}

export const SelectEntityCard = ({text, className, ...props}: SelectEntityCardProps) => (
    <Card className={cx(styles.selectEntityCard, className)} {...props}>
        <Text size={'md'} color={'muted'}>{text}</Text>
    </Card>
);

/* --- RadioButtonGroup ---------------------------------------------------- */

export interface RadioButtonGroupProps<T> extends Omit<ComponentPropsWithoutRef<'div'>, 'onChange'> {
    options: T[];
    render?: ConsusRender<T>;
    selected?: T;
    comparator?: (option: T) => boolean;
    onCheck: (option: T) => void;
    disabled?: boolean;
}

export function RadioButtonGroup<T>({
    options,
    render,
    onCheck,
    selected,
    comparator,
    disabled,
    className,
    ...props
}: RadioButtonGroupProps<T>) {
    const show = display(render);
    const isChecked = comparator ?? ((option: T) => option === selected);

    return (
        <div className={cx(styles.radioGroup, className)} role={'radiogroup'} {...props}>
            {options.map((option, index) => (
                <button key={index}
                        type={'button'}
                        role={'radio'}
                        aria-checked={isChecked(option)}
                        disabled={disabled}
                        data-checked={isChecked(option) || undefined}
                        data-disabled={disabled || undefined}
                        className={styles.radio}
                        onClick={() => !disabled && onCheck(option)}>
                    <span className={styles.radioBox} aria-hidden={true}/>
                    {show(option)}
                </button>
            ))}
        </div>
    );
}

/* --- OptionSelector ------------------------------------------------------ */

export interface OptionSelectorProps<T = unknown> extends Omit<ComponentPropsWithoutRef<'div'>, 'onChange'> {
    options?: T[];
    selected?: T;
    onChange?: (option: T | null) => void;
    comparator?: (option: T) => boolean;
    render?: ConsusRender<T>;
}

export function OptionSelector<T = unknown>({
    options = [],
    selected,
    onChange = () => {},
    comparator,
    render,
    className,
    ...props
}: OptionSelectorProps<T>) {
    const [innerSelected, setInnerSelected] = useState<T | null | undefined>(selected);
    const compare = comparator ?? ((option: T) => innerSelected === option);
    const show = display(render);

    /* Volver a clickear la opción elegida la deselecciona: es lo que hacía el
       original, y el formulario de proveedores depende de recibir `null`. */
    const handleChange = (option: T) => {
        const updated = option === innerSelected ? null : option;
        setInnerSelected(updated);
        onChange(updated);
    };

    return (
        <div className={cx(styles.optionSelector, className)} {...props}>
            {options.map((option, index) => (
                <Button key={index}
                        variant={'outline'}
                        intent={compare(option) ? 'brand' : 'neutral'}
                        pressed={compare(option)}
                        onClick={() => handleChange(option)}>
                    {show(option)}
                </Button>
            ))}
        </div>
    );
}

/* --- Botones interactivos ------------------------------------------------ */

/** Clase para el elemento PADRE, que revela el panel al pasar el mouse. */
export const interactiveButtonsPanelParentStyles = styles.interactiveParent;

export interface InteractiveRemoveButtonProps extends ComponentPropsWithoutRef<'button'> {
    onCorner?: boolean;
}

export const InteractiveRemoveButton = ({onCorner, className, ...props}: InteractiveRemoveButtonProps) => (
    <IconButton icon={faTimesCircle}
                intent={'danger'}
                variant={'ghost'}
                circle={true}
                mini={true}
                className={cx(onCorner && styles.interactiveCorner, className)}
                {...props}/>
);

export interface InteractiveButtonsPanelProps extends ComponentPropsWithoutRef<'div'> {
    showRemove: boolean;
    warningMessage: string;
    onAcceptRemove: () => void | Promise<void>;
    onEditClick: () => void;
}

export const InteractiveButtonsPanel = ({
    showRemove,
    warningMessage,
    onAcceptRemove,
    onEditClick,
    className,
    ...props
}: InteractiveButtonsPanelProps) => (
    <div className={cx(styles.interactivePanel, className)} {...props}>
        <IconButton icon={faEdit} variant={'outline'} circle={true} mini={true} onClick={onEditClick}/>
        {showRemove && (
            <ConfirmationPopoverButton message={warningMessage} onAccept={() => onAcceptRemove()}>
                {({onClick}) => (
                    <IconButton icon={faTrashAlt} intent={'danger'} variant={'outline'} circle={true} mini={true}
                                onClick={onClick}/>
                )}
            </ConfirmationPopoverButton>
        )}
    </div>
);

export const SubstractButton = ({children, ...props}: Omit<ComponentPropsWithoutRef<'button'>, 'color'> & Record<string, any>) => (
    <IconButton icon={faMinus} intent={'danger'} {...props}>{children}</IconButton>
);

/* --- HeaderTitleCard ----------------------------------------------------- */

export interface HeaderTitleCardProps extends ComponentPropsWithoutRef<'div'> {
    text: string;
    active: boolean;
    showEditButton?: boolean;
    showBadge?: boolean;
    onEditClick: () => void;
}

export const HeaderTitleCard = ({
    text,
    active,
    showEditButton = true,
    showBadge = true,
    onEditClick,
    className,
    ...props
}: HeaderTitleCardProps) => (
    <div className={cx(styles.headerTitleCard, className)} {...props}>
        <div className={styles.headerTitleCardTitle}>
            <Text size={'lg'} tag={'h1'} weight={'semiBold'}>{text}</Text>
            {showEditButton && (
                <IconButton icon={faEditRegular} intent={'warning'} variant={'outline'} circle={true} mini={true}
                            aria-label={'Editar'} onClick={onEditClick}/>
            )}
        </div>
        {showBadge && (
            <Badge intent={active ? 'success' : 'danger'}>{active ? 'ACTIVO' : 'INACTIVO'}</Badge>
        )}
    </div>
);

/* --- CardFooter ---------------------------------------------------------- */

export interface CardFooterProps extends ComponentPropsWithoutRef<'div'> {
    editLink: string;
    editTitle: string;
    removeTitle: string;
    confirmationRemoveMessage: string;
    onClickRemove: () => void | Promise<void>;
    onActionClick?: () => void | Promise<void>;
    actionText?: string;
    showRemoveButton?: boolean;
    showEditButton?: boolean;
    showActionButton?: boolean;
}

export const CardFooter = ({
    onActionClick,
    actionText,
    editLink,
    editTitle,
    removeTitle,
    onClickRemove,
    confirmationRemoveMessage,
    showActionButton = false,
    showRemoveButton = true,
    showEditButton = true,
    className,
    children,
    ...props
}: CardFooterProps) => {
    const [loading, setLoading] = useState(false);

    const handleActionClick = async () => {
        setLoading(true);
        await onActionClick?.();
        setLoading(false);
    };

    return (
        <div className={cx(styles.cardFooter, className)} {...props}>
            {showActionButton && !!onActionClick && (
                loading ? <Loader/> : <Button variant={'outline'} onClick={handleActionClick}>{actionText}</Button>
            )}
            <div className={styles.cardFooterButtons}>
                {children}
                {showEditButton && (
                    <Link to={editLink}><EditButton circle={true} title={editTitle} variant={'outline'}/></Link>
                )}
                {showRemoveButton && (
                    <ConfirmationPopoverButton message={confirmationRemoveMessage} onAccept={() => onClickRemove()}>
                        {({onClick}) => (
                            <IconButton circle={true} intent={'danger'} icon={faTrashAlt} onClick={onClick}
                                        variant={'outline'} title={removeTitle}/>
                        )}
                    </ConfirmationPopoverButton>
                )}
            </div>
        </div>
    );
};
