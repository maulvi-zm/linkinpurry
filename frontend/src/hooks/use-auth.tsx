export const useAuth = () => {
    /**
     * Checks if a user is currently authenticated
     * @returns boolean indicating if user is authenticated
     */
    const isAuthenticated = (): boolean => {
        return !!localStorage.getItem('auth_token');
    }

    return isAuthenticated
}

export type AuthContext = ReturnType<typeof useAuth>
