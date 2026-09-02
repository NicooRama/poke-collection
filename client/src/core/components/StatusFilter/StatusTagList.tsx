import {TagList} from "@consus/react-ui";
import {statusToDisplay} from "../../../home/pokemon.utils";
import {Status, statusList} from "../../../groups/group.interface";
import {cx} from "../../../shared/styles/cx";
import styles from "./StatusTagList.module.css";

export const objectStatusList = statusList.map((status: any) => ({value: status, label: statusToDisplay(status)}));

export interface StatusTagListProps {
    selected: Status | string;
    onChange: (status: any) => void;
    size?: string;
    "data-testid"?: string;
}

export const StatusTagList = ({selected, size = 'sm', onChange, ...props}: StatusTagListProps) => {
    return (<TagList className={cx(styles.list, size === 'xs' && styles.xs)}
                     items={objectStatusList}
                     selected={objectStatusList.find((item) => item.value === selected) ?? null}
                     render={'label'}
                     onChange={onChange}
                     conditionalClassName={(item: any) => `${item.value}-tag`}
                     {...props}
    />);
};
