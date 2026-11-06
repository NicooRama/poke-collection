import {ProviderModel} from "../provider/provider.model";
import {ProviderService} from "../provider/provider.service";

/*
 * Los grupos ya no se copian por usuario: el catálogo es uno solo y lo que
 * marca cada uno vive en `figureStates`. Inicializar solo le copia los
 * proveedores de la plantilla, que siguen siendo de cada usuario.
 */
const isInitialized = async (userId: string): Promise<boolean> => {
    return !!(await ProviderModel.exists({userId}));
};

/* `generationNumber` ya no recorta nada: se ven todas las figuras del catálogo. */
const initialize = async (userId: string, _generationNumber?: number) => {
    if (await isInitialized(userId)) {
        return;
    }
    await ProviderService.addProvidersToUser(userId);
}

export const UserService = {
    initialize,
    isInitialized
}
