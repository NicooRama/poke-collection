import '../modal.styles.css';
import {ComponentPropsWithoutRef} from 'react';
import {cx} from '../../shared/styles/cx';
import styles from './modal.module.css';

export const modalStyles = {
    content: {
        width: 'fit-content'
    }
};

export const ModalContainer = ({className, ...props}: ComponentPropsWithoutRef<'div'>) => (
    <div {...props} className={cx(styles.container, className)}/>
);
