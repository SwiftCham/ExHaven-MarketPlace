import React, { useState } from 'react';
import { useCart } from './cart-context';
import ShippingInfoForm from './ShippingInfoForm';
const { user } = useCart();

const OrderConfirmation = () => {
    const { cartItems, addToCart, subtractFromCart, removeFromCart } = useCart();
    const [shippingInfo, setShippingInfo] = useState(null);  // Temporary in-memory storage



    const proceedToPayment = async () => {
        if (!shippingInfo) {
            alert('Please save your shipping information first.');
            return;
        }
    };


    const calculateTotal = () => {
        return cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2);
    };

    const handleSaveShippingInfo = (info) => {
        setShippingInfo(info);
        console.log('Shipping Info:', info);
    };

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
                                <div className="cart-item-buttons">
                                    <button onClick={() => subtractFromCart(item._id)} className="cart-button">-</button>
                                    <button onClick={() => addToCart(item)} className="cart-button">+</button>
                                    <button onClick={() => removeFromCart(item._id)} className="cart-button">Remove</button>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>Your cart is empty.</p>
            )}

            <p className="cart-total">Total: €{calculateTotal()}</p>

            <h3>Shipping Address:</h3>
            <ShippingInfoForm onSave={handleSaveShippingInfo} />

            <h3>Payment Information:</h3>
            <p>//TODO: Redirect to payment provider</p>

            <button className="order-proceed-button" onClick={() => alert('Proceed to Payment')}>Proceed to Payment</button>
        </div>
    );
}

export default OrderConfirmation;
