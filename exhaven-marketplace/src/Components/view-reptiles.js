import React, { useEffect, useState } from 'react';
import Card from 'react-bootstrap/Card';
import Modal from 'react-bootstrap/Modal';
import { useCart } from './cart-context';

const ViewReptiles = () => {
    const API_URI = "https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/getReptiles";
    const [reptiles, setReptiles] = useState([]);
    const { addToCart, cartItems } = useCart();
    const [showModal, setShowModal] = useState(false);
    const [selectedImage, setSelectedImage] = useState('');

    const fetchReptiles = () => {
        fetch(API_URI)
            .then(res => res.json())
            .then(data => {
                setReptiles(data);
            })
            .catch(error => {
                console.error('Error fetching reptiles:', error);
            });
    };

    useEffect(() => {
        fetchReptiles();
        const interval = setInterval(fetchReptiles, 60000);
        return () => clearInterval(interval);
    }, []);

    const handleAddToCart = (reptile, event) => {
        event.stopPropagation();
        addToCart(reptile);
    };

    const canAddMoreToCart = (reptile) => {
        const itemInCart = cartItems.find(item => item._id === reptile._id);
        return itemInCart ? (itemInCart.quantity < reptile.stock) : true;
    };

    const openModal = (imageUrl, event) => {
        event.stopPropagation();
        setSelectedImage(imageUrl);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
    };

    return (
        <div className='main-content'>
            <h1>View Reptiles</h1>
            <p>Here you can view all the reptiles that are available for sale.</p>
            <div className='row'>
                {reptiles.map(reptile => (
                    <div className='col-sm-4 mb-3' key={reptile._id}>
                        <Card className="h-100 product-card" onClick={(event) => openModal(reptile.image, event)}>
                            <Card.Img variant="top" src={reptile.image} className='product-img' />
                            <Card.Body>
                                <Card.Title>{reptile.name}</Card.Title>
                                <Card.Subtitle className='mb-2 text-muted'>{reptile.species}</Card.Subtitle>
                                <Card.Subtitle className='mb-2 text-muted'>Lifespan: {reptile.age} years</Card.Subtitle>
                                <Card.Subtitle className='mb-2 text-muted'>€{reptile.price}</Card.Subtitle>
                                <div className='card-text-scroll'>
                                    <Card.Text>
                                        <h4>About Me</h4>
                                        {reptile.description}
                                    </Card.Text>
                                </div>
                                <Card.Text>Stock: {reptile.stock}</Card.Text>
                                <button
                                    className={reptile.stock > 0 ? 'buy-button' : 'buy-button disabled'}
                                    onClick={(event) => handleAddToCart(reptile, event)}
                                    disabled={!canAddMoreToCart(reptile)}
                                >
                                    {reptile.stock > 0 ? (canAddMoreToCart(reptile) ? "Add to Cart" : "Limit Reached") : "Out of Stock"}
                                </button>
                            </Card.Body>
                        </Card>
                    </div>
                ))}
            </div>
            {/* Modal for full-size image */}
            <Modal show={showModal} onHide={closeModal} centered>
                <Modal.Header closeButton />
                <Modal.Body>
                    <img src={selectedImage} alt="Full Size" style={{ width: '100%' }} />
                </Modal.Body>
            </Modal>
        </div>
    );
};

export default ViewReptiles;
