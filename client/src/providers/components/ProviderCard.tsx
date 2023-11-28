import {Provider} from "../provider.interface";
import {EntityListCard, Text} from '@consus/react-ui';

interface Props {
    provider: Provider;
    className?: string;
    onClickRemove: (event: any) => void;
    [props: string]: any
}

export const ProviderCard = ({provider, onClickRemove, className = '', ...props}: Props) => {
    return (<EntityListCard className={className}
                            confirmationRemoveMessage={'¿Estas seguro que queres eliminar el proveedor?'}
                            onClickRemove={onClickRemove}
                            {...props}>
        <div className={className}>
            <Text size="sm" weight="semiBold">
                {provider.name}
            </Text>
        </div>
    </EntityListCard>)
};
