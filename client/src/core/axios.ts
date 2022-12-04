import axios from "axios";
import {getStoredApiKey} from "../authorization/authorization.service";

const apiKey = getStoredApiKey();

const serverAxiosConfig: any = {
    baseURL: `/api`,
}

const axiosConfigs = [serverAxiosConfig];

const setApiKeyHeader = (config: any) => {
    config.headers = {
        ['x-api-key']: apiKey
    }
};

if(apiKey) {
    axiosConfigs.forEach(axiosConfig => setApiKeyHeader(axiosConfig));
}


export const serverAxiosInstance = axios.create(serverAxiosConfig);

const axiosInstances = [serverAxiosInstance];

export const setAuthorizationHeader = (xApiKey: string) => {
    axiosInstances.forEach(axiosInstance => axiosInstance.defaults.headers.common['x-api-key'] = xApiKey);
}

export const deleteAuthorizationHeader = () => {
    axiosInstances.forEach(axiosInstance => axiosInstance.defaults.headers.common['x-api-key'] = ``);
};
