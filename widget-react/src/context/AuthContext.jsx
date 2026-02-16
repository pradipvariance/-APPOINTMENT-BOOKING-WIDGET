import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

// Create Context
const AuthContext = createContext();

// Custom Hook
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [loading, setLoading] = useState(true);

    // Initialize Axios and check for stored token
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            // Set default header
            axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
            fetchUser();
        } else {
            setLoading(false);
        }
    }, []);

    const fetchUser = async () => {
        try {
            // Assuming backend runs on port 3000
            const response = await axios.get("http://localhost:3000/auth/me");
            setUser(response.data);
        } catch (error) {
            console.error("Failed to fetch user", error);
            logout();
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            const response = await axios.post("http://localhost:3000/auth/login", {
                email,
                password,
            });
            const { token, user } = response.data;

            localStorage.setItem("token", token);
            setToken(token);
            axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
            setUser(user);
            return { success: true, role: user.role };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || "Login failed" };
        }
    };

    const register = async (name, email, password) => {
        try {
            const response = await axios.post("http://localhost:3000/auth/register", {
                name,
                email,
                password,
            });
            const { token, user } = response.data;

            localStorage.setItem("token", token);
            setToken(token);
            axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
            setUser(user);
            return { success: true, role: user.role };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || "Registration failed" };
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
        delete axios.defaults.headers.common["Authorization"];
        setUser(null);
    };

    const value = {
        user,
        token,
        login,
        register,
        logout,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
