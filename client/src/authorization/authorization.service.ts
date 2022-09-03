export const storeApiKey = (apiKey: string) => {
    localStorage.setItem('apiKey', apiKey);
}

export const getStoredApiKey = () => {
    return localStorage.getItem('apiKey')
}
