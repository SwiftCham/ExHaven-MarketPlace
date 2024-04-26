import React, { useEffect, useState } from 'react';
import Card from 'react-bootstrap/Card';
import Modal from 'react-bootstrap/Modal';
import { useCart } from './cart-context';

const ViewProducts = () => {
    const API_URI = "https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/getProducts";
    const [products, setProducts] = useState([]);
    const { addToCart, cartItems } = useCart();
    const [showModal, setShowModal] = useState(false);
    const [selectedImage, setSelectedImage] = useState('');

    const fetchProducts = () => {
        fetch(API_URI)
            .then(res => res.json())
            .then(data => {
                setProducts(data);
            }).catch(error => {
                console.error('Error fetching products:', error);
            });
    };

    useEffect(() => {
        fetchProducts(); 
        const interval = setInterval(fetchProducts, 60000);
        return () => clearInterval(interval);
    }, []);

    const handleAddToCart = (product, event) => {
        event.stopPropagation();
        addToCart(product);
    };

    const canAddMoreToCart = (product) => {
        const itemInCart = cartItems.find(item => item._id === product._id);
        return itemInCart ? (itemInCart.quantity < product.stock) : true;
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
            <h1>View Products</h1>
            <p>Here you can view all the pet products that are available for sale.</p>
            <div className='row'>
                {products.map(product => (
                    <div className='col-sm-4 mb-3' key={product._id}>
                        <Card className="h-100 product-card" onClick={(event) => openModal(product.image, event)}>
                            <Card.Img variant="top" src={product.image} className='product-img' />
                            <Card.Body>
                                <Card.Title>{product.name}</Card.Title>
                                <Card.Subtitle className='mb-2 text-muted'>€{product.price}</Card.Subtitle>
                                <div className='card-text-scroll'>
                                    <Card.Text>
                                        <h4>Description</h4>
                                        {product.description}
                                    </Card.Text>
                                </div>
                                <Card.Text>Stock: {product.stock}</Card.Text>
                                <button
                                    className={product.stock > 0 ? 'buy-button' : 'buy-button disabled'}
                                    onClick={(event) => handleAddToCart(product, event)}
                                    disabled={!canAddMoreToCart(product)}
                                >
                                    {product.stock > 0 ? (canAddMoreToCart(product) ? "Add to Cart" : "Limit Reached") : "Out of Stock"}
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

export default ViewProducts;
