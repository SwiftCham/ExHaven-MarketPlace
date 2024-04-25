import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const AccountSettings = () => {
    const { user, updateUserDetails, fetchUserData, isLoggedIn } = useAuth();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        currentPassword: '',
        newPassword: ''
    });

    
    useEffect(() => {
        let didCancel = false; 

        const getUserData = async () => {
            if (isLoggedIn && !user) {
                try {
                    await fetchUserData();
                } catch (error) {
                    if (!didCancel) { 
                        console.error(error);
                    }
                }
            }
        };

        getUserData();

        return () => {
            didCancel = true; 
        };
    }, [isLoggedIn, user]); 

    useEffect(() => {
        if (user) {
            setFormData({
                username: user.username || '',
                email: user.email || '',
                currentPassword: '',
                newPassword: ''
            });
        }
    }, [user]);

    const handleChange = event => {
        const { name, value } = event.target;
        setFormData(prevFormData => ({
            ...prevFormData,
            [name]: value
        }));
    };

    const handleSubmit = async event => {
        event.preventDefault();
        if (!isLoggedIn) {
            alert('You must be logged in to update your account details.');
            return;
        }
        try {
            await updateUserDetails(formData);
        } catch (error) {
            console.error('Error updating user details:', error);
            alert('Failed to update user details.');
        }
    };

    if (!isLoggedIn) {
        return (
            <div>
                <h1>Account Settings</h1>
                <p>You must be logged in to view and update your account settings.</p>
            </div>
        );
    }

    return (
        <div>
            <h1>Account Settings</h1>
            <form onSubmit={handleSubmit}>
                <label>
                    Username:
                    <input type="text" name="username" value={formData.username} onChange={handleChange} />
                </label>
                <br />
                <label>
                    Email:
                    <input type="email" name="email" value={formData.email} onChange={handleChange} />
                </label>
                <br />
                <label>
                    Current Password:
                    <input type="password" name="currentPassword" value={formData.currentPassword} onChange={handleChange} />
                </label>
                <br />
                <label>
                    New Password (leave blank if you do not want to change it):
                    <input type="password" name="newPassword" value={formData.newPassword} onChange={handleChange} />
                </label>
                <br />
                <button type="submit">Update Details</button>
            </form>
        </div>
    );
};

export default AccountSettings;
