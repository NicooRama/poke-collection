export const config = {
    authenticationApiUrl: import.meta.env.VITE_AUTHENTICATION_API,
}

export const lang = localStorage.getItem('lang') || 'en';
