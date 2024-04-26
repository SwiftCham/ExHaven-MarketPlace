import React, { useState } from 'react';

const ShippingInfoForm = ({ onSave }) => {
    const [shippingInfo, setShippingInfo] = useState({
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        postCode: '',
        country: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setShippingInfo(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(shippingInfo);
        console.log('Shipping info saved:', shippingInfo);
    };

    return (
        <form onSubmit={handleSubmit}>
            <input type="text" name="addressLine1" value={shippingInfo.addressLine1} onChange={handleChange} placeholder="Address Line 1" />
            <input type="text" name="addressLine2" value={shippingInfo.addressLine2} onChange={handleChange} placeholder="Address Line 2" />
            <input type="text" name="city" value={shippingInfo.city} onChange={handleChange} placeholder="City" />
            <input type="text" name="state" value={shippingInfo.state} onChange={handleChange} placeholder="State" />
            <input type="text" name="postCode" value={shippingInfo.postCode} onChange={handleChange} placeholder="Post Code" />
            <input type="text" name="country" value={shippingInfo.country} onChange={handleChange} placeholder="Country" />
            <button type="submit">Save Shipping Info</button>
        </form>
    );
};

export default ShippingInfoForm;
