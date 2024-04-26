import React, { useEffect, useState } from 'react';
import Card from 'react-bootstrap/Card';
import Modal from 'react-bootstrap/Modal';
import { useCart } from './cart-context';

const ViewBirds = () => {
    const API_URI = "https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/getBirds";
    const [birds, setBirds] = useState([]);
    const { addToCart, cartItems } = useCart();
    const [showModal, setShowModal] = useState(false);
    const [selectedImage, setSelectedImage] = useState('');

    const fetchBirds = () => {
        fetch(API_URI)
            .then(res => res.json())
            .then(data => {
                setBirds(data);
            })
            .catch(error => {
                console.error('Error fetching birds:', error);
            });
    };

    useEffect(() => {
        fetchBirds();
        const interval = setInterval(fetchBirds, 60000);
        return () => clearInterval(interval);
    }, []);

    const handleAddToCart = (bird, event) => {
        event.stopPropagation();
        addToCart(bird);
    };

    const canAddMoreToCart = (bird) => {
        const itemInCart = cartItems.find(item => item._id === bird._id);
        return itemInCart ? (itemInCart.quantity < bird.stock) : true;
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
            <h1>View Birds</h1>
            <p>Here you can view all the birds that are available for sale.</p>
            <div className='row'>
                {birds.map(bird => (
                    <div className='col-sm-4 mb-3' key={bird._id}>
                        <Card className="h-100 product-card" onClick={(event) => openModal(bird.image, event)}>
                            <Card.Img variant="top" src={bird.image} className='product-img' />
                            <Card.Body>
                                <Card.Title>{bird.name}</Card.Title>
                                <Card.Subtitle className='mb-2 text-muted'>{bird.species}</Card.Subtitle>
                                <Card.Subtitle className='mb-2 text-muted'>Lifespan: {bird.age} years</Card.Subtitle>
                                <Card.Subtitle className='mb-2 text-muted'>€{bird.price}</Card.Subtitle>
                                <div className='card-text-scroll'>
                                    <Card.Text>
                                        <h4>About Me</h4>
                                        {bird.description}
                                    </Card.Text>
                                </div>
                                <Card.Text>Stock: {bird.stock}</Card.Text>
                                <button
                                    className={bird.stock > 0 ? 'buy-button' : 'buy-button disabled'}
                                    onClick={(event) => handleAddToCart(bird, event)}
                                    disabled={!canAddMoreToCart(bird)}
                                >
                                    {bird.stock > 0 ? (canAddMoreToCart(bird) ? "Add to Cart" : "Limit Reached") : "Out of Stock"}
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

export default ViewBirds;
