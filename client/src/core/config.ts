export const config = {
    authenticationApiUrl: import.meta.env.VITE_AUTHENTICATION_API,
    pokemonImageBaseUrl: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/"
}

export const lang = localStorage.getItem('lang') || 'en';
