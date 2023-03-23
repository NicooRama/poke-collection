const token = localStorage.getItem('token');
const userData = JSON.parse(localStorage.getItem('user') || '{}');

export const useUserData = () => {
    return userData;
}

export const useLoggedIn = () => {
    return !!token;
}

export const useIsAdmin = () => {
    return true;
}
