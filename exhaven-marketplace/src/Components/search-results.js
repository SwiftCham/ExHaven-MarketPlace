import React, { useEffect, useState, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import Card from 'react-bootstrap/Card';
import './search-results.css';
import { SearchContext } from './searchContext';
import { useCart } from './cart-context';
import Modal from 'react-bootstrap/Modal';

const SearchResults = () => {
    const [results, setResults] = useState([]);
    const { searchResults, setSearchResults } = useContext(SearchContext);
    const { addToCart, canAddMoreToCart } = useCart();
    const [showModal, setShowModal] = useState(false);
    const [selectedImage, setSelectedImage] = useState('');

    const location = useLocation();
    const searchQuery = new URLSearchParams(location.search).get('query');

    useEffect(() => {
        const performNewSearch = async () => {
            const response = await fetch(`https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/search?q=${encodeURIComponent(searchQuery)}`);
            const data = await response.json();
            setSearchResults({ query: searchQuery, results: data });
            setResults(data);
        };

        if (searchQuery && (!searchResults || searchResults.query !== searchQuery)) {
            performNewSearch();
        }
    }, [searchQuery, setSearchResults, searchResults]);

    const handleAddToCart = (item, event) => {
        event.stopPropagation();
        addToCart(item);
    };

    const openModal = (imageUrl) => {
        setSelectedImage(imageUrl);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
    };



    return (
        <div className='main-content'>
            <h2>Search Results</h2>
            <div className='row'>
                {results.length > 0 ? results.map((item) => (
                    <div className='col-sm-4 mb-3' key={item._id}>
                        <Card className="h-100 product-card" onClick={() => openModal(item.image)}>
                            <Card.Img variant="top" src={item.image} className='product-img' />
                            <Card.Body>
                                <Card.Title>{item.name}</Card.Title>
                                <Card.Text>{item.description}</Card.Text>
                                <Card.Text>Stock: {item.stock}</Card.Text>
                                <Card.Text>Price: €{item.price}</Card.Text>
                                {
                                    item.stock > 0 && canAddMoreToCart(item) ? (
                                        <button
                                            className='buy-button'
                                            onClick={(event) => handleAddToCart(item, event)}
                                            disabled={!canAddMoreToCart(item)} // Use the function here
                                        >
                                            Add to Cart
                                        </button>
                                    ) : (
                                        <Card.Text className="text-muted">Out of stock</Card.Text>
                                    )
                                }
                            </Card.Body>
                        </Card>
                    </div>
                )) : <p>No results found.</p>}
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


export default SearchResults;
