import axios from "axios";
import {config} from "./config";
import {getStoredApiKey} from "../authorization/authorization.service";

const apiKey = getStoredApiKey();

const apiAxiosConfig: any = {
    baseURL: `${config.apiUrl}/api`,
}

const serverAxiosConfig: any = {
    baseURL: `/api`,
}

const authAxiosConfig: any = {
    baseURL: `${config.authenticationApiUrl}/api`,
}

const axiosConfigs = [apiAxiosConfig, authAxiosConfig, serverAxiosConfig];

const setApiKeyHeader = (config: any) => {
    config.headers = {
        ['x-api-key']: apiKey
    }
};

if(apiKey) {
    axiosConfigs.forEach(axiosConfig => setApiKeyHeader(axiosConfig));
}

export const alimentaryApiAxiosInstance = axios.create(apiAxiosConfig);

export const authAxiosInstance = axios.create(authAxiosConfig);

export const serverAxiosInstance = axios.create(serverAxiosConfig);

const axiosInstances = [alimentaryApiAxiosInstance, authAxiosInstance, serverAxiosInstance];

export const setAuthorizationHeader = (xApiKey: string) => {
    axiosInstances.forEach(axiosInstance => axiosInstance.defaults.headers.common['x-api-key'] = xApiKey);
}

export const deleteAuthorizationHeader = () => {
    axiosInstances.forEach(axiosInstance => axiosInstance.defaults.headers.common['x-api-key'] = ``);
};
