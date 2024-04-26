import React, { useState, useContext, useEffect } from 'react';
import { useCart } from './cart-context';
import ShippingInfoForm from './ShippingInfoForm';
import { useAuth } from './AuthContext'; 

const OrderConfirmation = () => {
    const { cartItems, clearCart } = useCart();
    const [shippingInfo, setShippingInfo] = useState(null);
    const { fetchUserData } = useAuth(); 

    const calculateTotal = () => cartItems.reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2);

    const handleSaveShippingInfo = info => setShippingInfo(info);

    const storedUser = localStorage.getItem('user');
    const user = storedUser ? JSON.parse(storedUser) : null;


    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            fetchUserData().then(fetchedUser => {
                if (fetchedUser) {
                    localStorage.setItem('user', JSON.stringify(fetchedUser));
                    console.log('Fetched user data:', fetchedUser);
                }
            }).catch(error => {
                console.error('Failed to fetch user data:', error);
            });
        } else {
            console.log('User already in local storage');
        }
    }, [fetchUserData]);

    const proceedToPayment = async () => {
        if (!shippingInfo) {
            alert('Please fill in your shipping information.');
            return;
        }

        const orderData = {
            username: user.username,
            items: cartItems.map(item => ({
                _id: item._id,  
                type: item.type, 
                quantity: item.quantity,
            })),
            address: shippingInfo,
            email: user.email,
            total: calculateTotal(),
            timeOfPurchase: new Date().toISOString()
        };

        console.log('Order data:', orderData);
        try {
            const response = await fetch('https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/process-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            });
            if (response.ok) {
                const responseData = await response.json();
                alert('Order processed successfully! Order ID: ' + responseData.orderId);
                clearCart();
            } else {
                const errorData = await response.json();
                alert('Failed to process order: ' + errorData.error);
            }
        } catch (error) {
            console.error('There was an error processing your order:', error);
        }
    };

    if (!user) {
        return <div>Loading user data...</div>;  
    }
    

    return (
        <div style={{ padding: "20px" }}>
            <h1>Order Confirmation</h1>
            <h3>Shopping Cart:</h3>
            {cartItems.length > 0 ? (
                <ul>
                    {cartItems.map(item => (
                        <li key={item._id} className="cart-item-container">
                            <img src={item.image} alt={item.name} className="cart-item-image" />
                            <div className="cart-item-description">
                                <span className="cart-item-name">{item.name} - €{item.price.toFixed(2)} x {item.quantity}</span>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>Your cart is empty.</p>
            )}
            <p className="cart-total">Total: €{calculateTotal()}</p>
            <ShippingInfoForm onSave={handleSaveShippingInfo} />
            <button className="order-proceed-button" onClick={proceedToPayment}>Proceed to Payment</button>
            <br />
            <br />
            <br />
            <br /> {/* Add some space between the button and the footer */}

        </div>
    );
};

export default OrderConfirmation;
