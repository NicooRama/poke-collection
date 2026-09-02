import {Text} from '@consus/react-ui';
import {statusIntent, statusToDisplay} from "../pokemon.utils";

/**
 * El color ya no se resuelve interpolando el theme: `intent` deriva los tokens
 * del estado (`--consus-fg-success`, `--consus-fg-danger`, ...).
 */
export const StatusText = ({status, ...props}: any) => (
    <Text size={'sm'} weight={'bold'} intent={statusIntent(status)} {...props}>
        {statusToDisplay(status)}
    </Text>
);
