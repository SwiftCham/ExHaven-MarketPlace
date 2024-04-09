
import React, { useEffect, useState } from 'react';
import Card from 'react-bootstrap/Card';
import { useCart } from './cart-context';


const ViewFoods = () => {

  const API_URI = "https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/getFood"
  const [foods, setFoods] = useState([]);

  const {addToCart} = useCart();
 
  const fetchFoods = () => {
    fetch(API_URI)
      .then((res) => res.json())
      .then((data) => {
        setFoods(data);
      }).catch((error) => {
        console.log(error);
      });
  };

  useEffect(() => {
    fetchFoods(); 
    const interval = setInterval(fetchFoods, 60000); //refreshes call every minute to update stock for user without page refresh

    return () => clearInterval(interval); 
  }, []);

  const handleAddToCart = (food) => {
    addToCart(food);
  };

  return (
    <div className='main-content'>
      <h1>View Foods</h1>
      <p>Here you can view all the Food products that are available for sale</p>
      <div className='row'>
        {foods.map((food) => {
          if (food.stock > 0) {
            return (
              <div className='col-sm-4 mb-3' key={food._id}>
                <Card className="h-100 product-card">
                  <Card.Img variant="top" src={food.image} className='product-img' />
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
                    <button className='buy-button' onClick={() => { handleAddToCart(food); }}>Add to Cart</button>
                  </Card.Body>
                </Card>
              </div>
            );
          }
          return null; // If stock is 0, return null to render nothing.
        })}
      </div>
    </div>
  );

}



export default ViewFoods;