import {Provider} from "../provider.interface";
import {HeaderTitleCard, Text} from '@consus/react-ui';
import styles from './ProviderDetails.module.css';

interface Props {
    provider: Provider;
    onEditClick: () => void;
}

export const ProviderDetails = ({provider, onEditClick}: Props) => {
    return (<div className={styles.container}>
        <HeaderTitleCard text={provider.name} showBadge={false} active={true} onEditClick={onEditClick}/>
        <div>
            <Text size={'sm'} tag={'h2'}>Página de búsqueda: </Text>
            <Text size={'sm'} weight={'semiBold'}>{provider.searchPage}</Text>
        </div>
    </div>)
};
