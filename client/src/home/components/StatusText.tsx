import {Text} from '@consus/react-ui';
import {statusIntent, statusToDisplay} from "../pokemon.utils";
import {cx} from "../../shared/styles/cx";
import statusStyles from "../../shared/styles/status.module.css";

/**
 * El color ya no se resuelve interpolando el theme: `intent` deriva los tokens
 * del estado (`--consus-fg-success`, `--consus-fg-danger`, ...). "Perfecto" es la
 * excepción: no hay intent dorado y lo repinta `status.module.css`.
 */
export const StatusText = ({status, className, ...props}: any) => (
    <Text size={'sm'}
          weight={'bold'}
          intent={statusIntent(status)}
          data-status={status}
          className={cx(statusStyles.status, statusStyles.text, className)}
          {...props}>
        {statusToDisplay(status)}
    </Text>
);
