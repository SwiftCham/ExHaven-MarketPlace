
import React, { useEffect, useState } from 'react';
import Card from 'react-bootstrap/Card';
import { useCart } from './cart-context';


const ViewBirds = () => {

  const API_URI = "https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/getBirds"
  const [birds, setBirds] = useState([]);

  const {addToCart} = useCart();
 
  const fetchBirds = () => {
    fetch(API_URI)
      .then((res) => res.json())
      .then((data) => {
        setBirds(data);
      }).catch((error) => {
        console.log(error);
      });
  };

  useEffect(() => {
    fetchBirds(); 
    const interval = setInterval(fetchBirds, 60000); //refreshes call every minute to update stock for user without page refresh

    return () => clearInterval(interval); 
  }, []);

  const handleAddToCart = (bird) => {
    addToCart(bird);
  };

  return (
    <div className='main-content'>
      <h1>View Birds</h1>
      <p>Here you can view all the birds that are available for sale</p>
      <div className='row'>
        {birds.map((bird) => {
          if (bird.stock > 0) {
            return (
              <div className='col-sm-4 mb-3' key={bird._id}>
                <Card className="h-100 product-card">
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
                    <button className='buy-button' onClick={() => { handleAddToCart(bird); }}>Add to Cart</button>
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



export default ViewBirds;