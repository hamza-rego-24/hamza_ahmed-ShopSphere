import { createContext, useContext, useState, useEffect } from "react";
import api from './Axios.jsx';


export const AuthContext = createContext(null);


export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // setUser({ name, userId });
        // setLoading(false);
        (async function () {
            setLoading(true);
            await api.get('/profile', { withCredentials: true }) // <--- CRITICAL: Tells axios to send cookies
                .then(response => {
                    setUser(response.data.user); // Logged in, save user info
                })
                .catch(() => {
                    setUser(null); // Not logged in
                })
                .finally(() => setLoading(false));
        }())
    }, []);

    const login = async function (credentials) {
        try {
            setLoading(true);
            const response = await api.post('/login', credentials, { withCredentials: true });
            setUser(response.data.user)
            setLoading(false);
        } catch (error) {
            console.log(error);
            setLoading(false);
        }
    }
    const logout = async function () {
        await api.post('/logout', {}, { withCredentials: true });
        setUser(null);
    }
    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}