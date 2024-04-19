import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext'; // Ensure this path is correct
import styles from './admin-page.module.css';

const AdminPage = () => {
    const [action, setAction] = useState('add');
    const [itemType, setItemType] = useState('birds');
    const [items, setItems] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        image: '',
        species: '',
        price: '',
        description: '',
        stock: ''
    });

    const { isAdmin } = useAuth();

    const apiEndpoints = {
        add: {
            birds: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/addBird',
            reptiles: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/addReptile',
            products: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/addProduct',
            food: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/addFood'
        },
        get: {
            birds: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/getBirds',
            reptiles: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/getReptiles',
            products: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/getProducts',
            food: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/getFood'
        },
        update: {
            birds: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/updateBird/',
            reptiles: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/updateReptile/',
            products: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/updateProduct/',
            food: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/updateFood/'
        },
        delete: {
            birds: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/deleteBird/',
            reptiles: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/deleteReptile/',
            products: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/deleteProduct/',
            food: 'https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/deleteFood/'
        }
    };

    useEffect(() => {
        if (isAdmin && action !== 'add') { // Ensure that items are fetched only if the user is an admin and not adding a new item
            fetchItems(itemType);
        }
    }, [itemType, action, isAdmin]);

    const handleActionChange = (e) => {
        setAction(e.target.value);
        setSelectedItem(null);
        setFormData({
            name: '',
            image: '',
            species: '',
            price: '',
            description: '',
            stock: ''
        });
    };

    const handleItemTypeChange = (e) => {
        setItemType(e.target.value);
        setSelectedItem(null);
        setFormData({
            name: '',
            image: '',
            species: '',
            price: '',
            description: '',
            stock: ''
        });
    };

    const handleItemChange = (e) => {
        setSelectedItem(e.target.value);
        const item = items.find(item => item._id === e.target.value);
        setFormData(item || {
            name: '',
            image: '',
            species: '',
            price: '',
            description: '',
            stock: ''
        });
    };

    const fetchItems = (type) => {
        const endpoint = apiEndpoints.get[type];
        fetch(endpoint)
            .then(response => response.json())
            .then(data => setItems(data))
            .catch(error => console.error('Error fetching items:', error));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevFormData => ({
            ...prevFormData,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!isAdmin) {
            alert("You are not authorized to perform this action.");
            return;
        }
        let endpoint = apiEndpoints[action][itemType];
        let method = 'POST';
        let body = JSON.stringify(formData);

        if (action === 'update' && selectedItem) {
            endpoint += selectedItem;
            method = 'PUT';
        } else if (action === 'delete' && selectedItem) {
            endpoint += selectedItem;
            method = 'DELETE';
            body = null;
        }

        fetch(endpoint, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: body
        })
        .then(response => response.json())
        .then(data => {
            setFormData({
                name: '',
                image: '',
                species: '',
                price: '',
                description: '',
                stock: ''
            });
            if (action !== 'add') {
                fetchItems(itemType);
            }
            console.log('Success:', data);
        })
        .catch(error => {
            console.error('Error:', error);
        });
    };

    if (!isAdmin) {
        return (
            <div className={styles.container}>
                <h1>Access Denied</h1>
                <p>You do not have the necessary permissions to access this page.</p>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <h1>Admin Page</h1>
            <form onSubmit={handleSubmit} className={styles.form}>
                <label>
                    Action:
                    <select value={action} onChange={handleActionChange}>
                        <option value="add">Add</option>
                        <option value="update">Edit</option>
                        <option value="delete">Delete</option>
                    </select>
                </label>
                <br />
                
                <label>
                    Item Type:
                    <select value={itemType} onChange={handleItemTypeChange}>
                        <option value="birds">Birds</option>
                        <option value="reptiles">Reptiles</option>
                        <option value="food">Food</option>
                        <option value="products">Products</option>
                    </select>
                </label>
                <br />
                
                {action !== 'add' && (
                    <label>
                        Select Item:
                        <select value={selectedItem || ''} onChange={handleItemChange}>
                            {items.map((item) => (
                                <option key={item._id} value={item._id}>{item.name}</option>
                            ))}
                        </select>
                    </label>
                )}
                <br />
                
                {action !== 'delete' && (
                    <>
                        <input type="text" name="name" placeholder="Name" value={formData.name} onChange={handleInputChange} />
                        <input type="text" name="image" placeholder="Image URL" value={formData.image} onChange={handleInputChange} />
                        {itemType !== 'products' && itemType !== 'food' && (
                            <>
                                <input type="text" name="species" placeholder="Species" value={formData.species} onChange={handleInputChange} />
                            </>
                        )}
                        <input type="text" name="price" placeholder="Price" value={formData.price} onChange={handleInputChange} />
                        <input type="text" name="description" placeholder="Description" value={formData.description} onChange={handleInputChange} />
                        <input type="number" name="stock" placeholder="Stock" value={formData.stock} onChange={handleInputChange} />
                    </>
                )}
                <br />

                <input type="submit" value={action.charAt(0).toUpperCase() + action.slice(1)} />
            </form>
        </div>
    );
};

export default AdminPage;