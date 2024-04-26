import React, { createContext, useEffect, useState, useContext, useCallback } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [user, setUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);


    useEffect(() => {
        const session = localStorage.getItem('session');
        const admin = localStorage.getItem('isAdmin') === 'true';
        if (session) {
            setIsLoggedIn(true);
            setIsAdmin(admin);
        }
    }, []);

    const login = async (data) => {
        localStorage.setItem('session', 'active');
        localStorage.setItem('isAdmin', data.isAdmin);
        setIsLoggedIn(true);
        setIsAdmin(data.isAdmin);
        await fetchUserData();
        localStorage.setItem('user', JSON.stringify(user));
        console.log('User in storage:', user);

    };

    const logout = () => {
        fetch('https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/logout', {
            method: 'POST',
            credentials: 'include'
        }).then(() => {
            return fetch('https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/clear-cart', {
                credentials: 'include'
            });
        }).then(() => {
            localStorage.removeItem('session');
            localStorage.removeItem('isAdmin');
            localStorage.removeItem('shippingInfo');
            localStorage.removeItem('cartItems');
            localStorage.removeItem('user');
            setIsLoggedIn(false);
            setIsAdmin(false);
        });
    };

    const updateUserDetails = async (formData) => {
        const { username, email, currentPassword, newPassword } = formData;
        console.log(`Sending update with:`, formData);
    
        try {
            const response = await fetch('https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/update-user-details', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    username,
                    email,
                    password: currentPassword, 
                    newPassword
                })
            });
    
            if (!response.ok) {
                throw new Error('Failed to update user details');
            }
    
            const updatedData = await response.json();
            setUser(prev => ({ ...prev, ...updatedData }));
            alert('User details updated successfully');
        } catch (error) {
            console.error('Error updating user details:', error);
            alert(error.message);
        }
    };
    
    

    const fetchUserData = useCallback(async () => {
        try {
            const response = await fetch('https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/user', {
                credentials: 'include'
            });
            if (!response.ok) {
                throw new Error('Failed to fetch user data');
            }
            const data = await response.json();
            setUser(data.user);
            localStorage.setItem('user', JSON.stringify(data.user));
            return data.user; 
        } catch (error) {
            console.error('Error fetching user data:', error);
            return null; 
        }
    }, []);
    
    
    
    return (
        <AuthContext.Provider value={{ isLoggedIn, isAdmin, login, logout, updateUserDetails, fetchUserData }}>
            {children}
        </AuthContext.Provider>
    );
};
