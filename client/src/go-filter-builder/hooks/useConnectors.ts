import {useState} from "react";

/** `&` es Y, `,` es O. El default es Y: sumar condiciones, no alternativas. */
const DEFAULT_CONNECTOR = '&';

/**
 * El conector que sigue a cada filtro.
 *
 * Hay uno por filtro y no uno por PAR de filtros activos: `buildFilter` recorre
 * la configuración entera y usa `connectors[i]` para el filtro `i`, así que el
 * índice tiene que seguir siendo el de la configuración aunque el filtro de al
 * lado esté apagado.
 */
export const useConnectors = (length: number) => {
    const [connectors, setConnectors] = useState(() => new Array(length).fill(DEFAULT_CONNECTOR));

    const updateConnector = (index: number) => (connector: string) => {
        setConnectors((current) => {
            const updated = [...current];
            updated[index] = connector;
            return updated;
        });
    };

    const resetConnectors = () => setConnectors(new Array(length).fill(DEFAULT_CONNECTOR));

    return {connectors, updateConnector, resetConnectors};
};
