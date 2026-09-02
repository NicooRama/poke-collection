import {Card, Text} from '@consus/react-ui';
import styles from './EmptyMessage.module.css';

interface Props {
    message: string;
}

export const EmptyMessage = ({message}: Props) => {
    return (<Card className={styles.styledCard}>
        <Text size={'md'} weight={'semiBold'} color={'fade'}>
            {message}
        </Text>
    </Card>)
};
