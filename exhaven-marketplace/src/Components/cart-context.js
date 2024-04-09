import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);

    const addToCart = (item) => {
        setCartItems((prevItems) => {
            const existingItemIndex = prevItems.findIndex((i) => i._id === item._id);

            if (existingItemIndex > -1) {
                // Item exists, update the quantity
                const updatedItems = [...prevItems];
                updatedItems[existingItemIndex] = {
                    ...updatedItems[existingItemIndex],
                    quantity: updatedItems[existingItemIndex].quantity + 1,
                };
                return updatedItems;
            } else {
                // Item does not exist, add as new item
                return [...prevItems, { ...item, quantity: 1 }];
            }
        });
    };

    const subtractFromCart = (item) => {
        setCartItems((prevItems) => {
            const existingItemIndex = prevItems.findIndex((i) => i._id === item._id);
            if (existingItemIndex > -1) {
                // Subtract the quantity or remove if it's the last one
                const updatedItems = [...prevItems];
                const currentQuantity = updatedItems[existingItemIndex].quantity;
                if (currentQuantity > 1) {
                    updatedItems[existingItemIndex] = {
                        ...updatedItems[existingItemIndex],
                        quantity: currentQuantity - 1,
                    };
                } else {
                    // Remove the item from the cart if quantity would go below 1
                    updatedItems.splice(existingItemIndex, 1);
                }
                return updatedItems;
            }
            return prevItems; // If item isn't found, return the previous items
        });
    };

    const removeFromCart = (item) => {
        setCartItems((prevItems) => prevItems.filter((i) => i._id !== item._id));
    };

    const value = {
        cartItems,
        addToCart,
        subtractFromCart,
        removeFromCart,
    };

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};