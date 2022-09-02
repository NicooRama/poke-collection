import {Provider} from "../provider.interface";
import {EntityListCard} from "../../shared/components/entity-list-card/EntityListCard";
import {Text} from '@consus/react-ui-v2';

/** @jsxImportSource @emotion/react */

interface Props {
    provider: Provider;
    className?: string;
    onClickRemove: (provider: Provider) => void;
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
