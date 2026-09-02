import {ComponentProps} from 'react';
import {FormDateInput} from '@consus/react-forms';
import styles from './inlineFormControl.module.css';

type Props = ComponentProps<typeof FormDateInput>;

export const InlineFormDateInput = ({className, ...props}: Props) => (
    <FormDateInput {...props} className={[styles.inline, className].filter(Boolean).join(' ')} />
);
