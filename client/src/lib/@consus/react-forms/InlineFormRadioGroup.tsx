import {ComponentProps} from 'react';
import {FormRadioGroup} from '@consus/react-forms';
import styles from './inlineFormControl.module.css';

type Props = ComponentProps<typeof FormRadioGroup>;

export const InlineFormRadioGroup = ({className, ...props}: Props) => (
    <FormRadioGroup {...props} className={[styles.inline, className].filter(Boolean).join(' ')} />
);
