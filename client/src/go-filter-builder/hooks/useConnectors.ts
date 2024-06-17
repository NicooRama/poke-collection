import {useState} from "react";

export const useConnectors = (length: number) => {
    const [connectors, setConnectors] = useState(new Array(length).fill('&'));

    const updateConnector = (index: number) => (connector: string) => {
        setConnectors((connectors) => {
            const updatedConnectors = [...connectors];
            updatedConnectors[index] = connector;
            return updatedConnectors;
        })
    }

    return {connectors, updateConnector};
}
