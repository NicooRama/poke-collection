import {CollectionVariant} from "../../collection.interface";
import {Status} from "../../../groups/group.interface";
import {getNextStatus, variantIconMap} from "../../collection.utils";
import status from "../../../shared/styles/status.module.css";
import styles from "./VariantIcon.module.css";

export interface VariantIconProps {
    variant: CollectionVariant;
    status: Status;
    onClick: (status: Status, variant: CollectionVariant) => void | Promise<void>;
    "data-testid"?: string;
}

export const VariantIcon = ({variant, onClick, status: statusValue = 'pending', ...props}: VariantIconProps) => {
    const handleStatusChange = () => {
        onClick(getNextStatus(statusValue), variant);
    }

    return (<div data-testid={"variant-icon"}
                 className={`${status.status} ${styles.container}`}
                 data-status={statusValue}
                 onClick={handleStatusChange}
                 {...props}>
        <img className={styles.icon} src={variantIconMap[variant.type]} alt={variant.name} title={variant.name}/>
    </div>)
};
