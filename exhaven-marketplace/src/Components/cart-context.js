import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);

    useEffect(() => {
        const  handleLogout = () => {
            setCartItems([]);
        }

        window.addEventListener('logout', handleLogout);
        return () => window.removeEventListener('logout', handleLogout);
    }, []);

    const fetchCartItems = () => {
        fetch('https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/get-cart', {
            credentials: 'include'
        })
        .then(response => response.json())
        .then(data => setCartItems(data.cart))
        .catch(error => console.error('Error fetching cart:', error));
    };

    const addToCart = (item) => {
        fetch('https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/add-to-cart', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ item })
        })
        .then(response => response.json())
        .then(data => {
            setCartItems(data.cart);
        })
        .catch(error => console.error('Error adding to cart:', error));
    };

    const subtractFromCart = (itemId) => {
        fetch('https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/subtract-from-cart', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ itemId })
        })
        .then(response => response.json())
        .then(data => {
            setCartItems(data.cart);
        })
        .catch(error => console.error('Error subtracting from cart:', error));
    };

    const removeFromCart = (itemId) => {
        fetch('https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/remove-from-cart', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ itemId })
        })
        .then(response => response.json())
        .then(data => {
            setCartItems(data.cart);
        })
        .catch(error => console.error('Error removing from cart:', error));
    };


    const value = {
        cartItems,
        addToCart,
        subtractFromCart,
        removeFromCart,
        fetchCartItems
    };

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
