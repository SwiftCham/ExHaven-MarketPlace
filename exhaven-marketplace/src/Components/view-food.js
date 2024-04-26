import React, { useEffect, useState } from 'react';
import Card from 'react-bootstrap/Card';
import Modal from 'react-bootstrap/Modal';
import { useCart } from './cart-context';

const ViewFoods = () => {
  const API_URI = "https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/getFood";
  const [foods, setFoods] = useState([]);
  const { addToCart, cartItems } = useCart();
  const [showModal, setShowModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');

  const fetchFoods = () => {
    fetch(API_URI)
      .then(res => res.json())
      .then(data => setFoods(data))
      .catch(error => console.error('Error fetching foods:', error));
  };

  useEffect(() => {
    fetchFoods();
    const interval = setInterval(fetchFoods, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleAddToCart = (food, event) => {
    event.stopPropagation();
    addToCart(food);
  };

  const openModal = (imageUrl, event) => {
    event.stopPropagation(); 
    setSelectedImage(imageUrl);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const canAddMoreToCart = (food) => {
    const itemInCart = cartItems.find(item => item._id === food._id);
    return itemInCart ? (itemInCart.quantity < food.stock) : true;
  };

  return (
    <div className='main-content'>
      <h1>View Foods</h1>
      <p>Here you can view all the Food products that are available for sale</p>
      <div className='row'>
        {foods.map(food => (
          <div className='col-sm-4 mb-3' key={food._id}>
            <Card className="h-100 product-card">
              <Card.Img variant="top" src={food.image} className='product-img' onClick={(event) => openModal(food.image, event)} />
              <Card.Body>
                <Card.Title>{food.name}</Card.Title>
                <Card.Subtitle className='mb-2 text-muted'>€{food.price}</Card.Subtitle>
                <div className='card-text-scroll'>
                  <Card.Text>
                    <h4>Description</h4>
                    {food.description}
                  </Card.Text>
                </div>
                <Card.Text>Stock: {food.stock}</Card.Text>
                <button
                  className={food.stock > 0 ? 'buy-button' : 'buy-button disabled'}
                  onClick={(event) => handleAddToCart(food, event)}
                  disabled={!canAddMoreToCart(food)}
                >
                  {food.stock > 0 ? (canAddMoreToCart(food) ? "Add to Cart" : "Limit Reached") : "Out of Stock"}
                </button>
              </Card.Body>
            </Card>
          </div>
        ))}
      </div>
      <Modal show={showModal} onHide={closeModal} centered>
        <Modal.Header closeButton />
        <Modal.Body>
          <img src={selectedImage} alt="Full Size" style={{ width: '100%' }} />
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default ViewFoods;
