/// <reference types="mongoose" />
import { Provider } from "./provider.interface";
export declare const ProviderService: {
    findOfSystem: () => Promise<import("mongoose").LeanDocument<Provider & import("mongoose").Document<any, any, any>>[]>;
    addProvidersToUser: (userId: string) => Promise<(Provider & import("mongoose").Document<any, any, any>)[]>;
};
