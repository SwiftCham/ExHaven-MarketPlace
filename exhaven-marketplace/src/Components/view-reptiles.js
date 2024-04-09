
import React, { useEffect, useState } from 'react';
import Card from 'react-bootstrap/Card';
import { useCart } from './cart-context';


const ViewReptiles = () => {

  const API_URI = "https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/getReptiles"
  const [reptiles, setReptiles] = useState([]);

  const {addToCart} = useCart();
 
  const fetchReptiles = () => {
    fetch(API_URI)
      .then((res) => res.json())
      .then((data) => {
        setReptiles(data);
      }).catch((error) => {
        console.log(error);
      });
  };

  useEffect(() => {
    fetchReptiles(); 
    const interval = setInterval(fetchReptiles, 60000); //refreshes call every minute to update stock for user without page refresh

    return () => clearInterval(interval); 
  }, []);

  const handleAddToCart = (reptile) => {
    addToCart(reptile);
  };

  return (
    <div className='main-content'>
      <h1>View Reptiles</h1>
      <p>Here you can view all the reptiles that are available for sale</p>
      <div className='row'>
        {reptiles.map((reptile) => {
          if (reptile.stock > 0) {
            return (
              <div className='col-sm-4 mb-3' key={reptile._id}>
                <Card className="h-100 product-card">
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
                    <button className='buy-button' onClick={() => { handleAddToCart(reptile); }}>Add to Cart</button>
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



export default ViewReptiles;