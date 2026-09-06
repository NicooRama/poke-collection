import {useNavigate} from 'react-router-dom';
import {useQueryParams} from '../router.hooks';
import {queryParamsObjectToString} from '../../utils/router.utils';

/**
 * Los filtros de una pantalla, guardados en la query string.
 *
 * Vivir en la URL y no en un `useState` es lo que hace que una búsqueda se
 * pueda compartir, recargar y volver atrás — y es de donde ya los leen los
 * hooks de datos (`useGroupParams`, `useCollections`).
 *
 * Existe porque cada pantalla repetía el mismo baile de copiar los params,
 * borrar la clave cuando el valor es falso y navegar. Con la copia a mano era
 * fácil olvidarse del `delete` y dejar `?original=false` en la URL, que el
 * backend interpreta como filtro activo.
 */
export const useQueryFilters = () => {
    const params = useQueryParams();
    const navigate = useNavigate();

    const apply = (updated: Record<string, unknown>) =>
        navigate({search: queryParamsObjectToString(updated)}, {replace: true});

    /** Un valor vacío BORRA la clave en vez de escribirla vacía. */
    const setFilter = (key: string, value: unknown) => {
        const updated: Record<string, unknown> = {...params};
        if (value === undefined || value === null || value === '' || value === false) {
            delete updated[key];
        } else {
            updated[key] = value;
        }
        apply(updated);
    };

    /** Prende y apaga un filtro de sí/no. */
    const toggleFilter = (key: string) => setFilter(key, !params[key]);

    /** Elige uno excluyente: volver a elegir el activo lo apaga. */
    const selectFilter = (key: string, value: string) =>
        setFilter(key, params[key] === value ? undefined : value);

    const clearFilters = (keys: string[]) => {
        const updated: Record<string, unknown> = {...params};
        keys.forEach((key) => delete updated[key]);
        apply(updated);
    };

    return {params, setFilter, toggleFilter, selectFilter, clearFilters};
};
