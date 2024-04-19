import React, { createContext, useEffect, useState, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        // Assuming 'isAdmin' state is saved in localStorage. This is not typical and should be handled more securely.
        const admin = localStorage.getItem('isAdmin') === 'true';
        setIsLoggedIn(!!localStorage.getItem('session'));
        setIsAdmin(admin);
    }, []);

    const login = (data) => {
        if (data.isAdmin !== undefined) {
            localStorage.setItem('session', 'active'); // You can set a session flag in local storage
            localStorage.setItem('isAdmin', data.isAdmin);
            setIsLoggedIn(true);
            setIsAdmin(data.isAdmin);
        } else {
            console.error("The 'isAdmin' property is missing in the login response data:", data);
        }
    };

    const logout = () => {
        localStorage.removeItem('session');
        localStorage.removeItem('isAdmin');
        setIsLoggedIn(false);
        setIsAdmin(false);
    };

    return (
        <AuthContext.Provider value={{ isLoggedIn, isAdmin, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);