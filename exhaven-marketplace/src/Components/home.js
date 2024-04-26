import React, { useState, useEffect } from 'react';
import { Carousel } from 'react-bootstrap';

const Home = () => {
    const [trendingItems, setTrendingItems] = useState([]);

    useEffect(() => {
        fetch('https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/getCarouselItems')
            .then(response => response.json())
            .then(data => setTrendingItems(data))
            .catch(error => console.log(error));
    }, []);

    return (
        <div>
            <h1>Welcome to the Ex-Haven!</h1>
            <h3>Trending Products:</h3>
            <Carousel>
                {trendingItems.map((item, index) => (
                    <Carousel.Item key={item._id}>
                        <img
                            className="d-block w-100"
                            src={item.image}
                            alt={item.name}
                        />
                        <Carousel.Caption>
                            <h5>{item.name}</h5>
                            <p>{item.description}</p>
                        </Carousel.Caption>
                    </Carousel.Item>
                ))}
            </Carousel>
            <h3>About Us</h3>
            <p>
                Here at Ex-Haven we believe that the word "Exotic" should only apply to the nature of the
                creatures we sell and not the price nor difficulty of obtaining them. We are a marketplace
                made by breeders, meaning we skip the cold pet trade, and go straight for what matters; quality
                and care. We are a community of animal lovers and breeders who are dedicated to providing the best,
                and healthiest specimens as well as all the equipment and knowledge needed to care for them, all in one
                place, and one price.
            </p>
            <br />
        <br />
        <br />
        </div>
    );
};

export default Home;
