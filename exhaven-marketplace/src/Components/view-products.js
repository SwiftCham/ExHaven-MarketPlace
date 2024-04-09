
import React, { useEffect, useState } from 'react';
import Card from 'react-bootstrap/Card';
import { useCart } from './cart-context';


const ViewProducts = () => {

  const API_URI = "https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/getProducts"
  const [products, setProducts] = useState([]);

  const {addToCart} = useCart();
 
  const fetchFoods = () => {
    fetch(API_URI)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
      }).catch((error) => {
        console.log(error);
      });
  };

  useEffect(() => {
    fetchFoods(); 
    const interval = setInterval(fetchFoods, 60000); //refreshes call every minute to update stock for user without page refresh

    return () => clearInterval(interval); 
  }, []);

  const handleAddToCart = (product) => {
    addToCart(product);
  };

  return (
    <div className='main-content'>
      <h1>View Products</h1>
      <p>Here you can view all the pet products that are available for sale</p>
      <div className='row'>
        {products.map((product) => {
          if (product.stock > 0) {
            return (
              <div className='col-sm-4 mb-3' key={product._id}>
                <Card className="h-100 product-card">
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
                    <button className='buy-button' onClick={() => { handleAddToCart(product); }}>Add to Cart</button>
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



export default ViewProducts;