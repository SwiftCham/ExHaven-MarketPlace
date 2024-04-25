// NavbarWithSearch.js
import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from 'react-bootstrap/esm/Navbar';
import Nav from 'react-bootstrap/esm/Nav';
import Container from 'react-bootstrap/Container';
import { Carousel } from 'react-bootstrap';
import { Modal, Button } from 'react-bootstrap';
import { useCart } from './cart-context';
import { useAuth } from './AuthContext';
import { SearchContext } from './searchContext';


const CartItem = ({ item }) => {
    const { removeFromCart, subtractFromCart } = useCart();


    return (
        <div className="cart-item">
            <span>{item.name} - Qty: {item.quantity}</span>
            <button onClick={() => subtractFromCart(item._id)}>-</button>
            <button onClick={() => removeFromCart(item._id)}>Remove</button>
        </div>
    );
};

const NavbarWithSearch = () => {

    const { cartItems } = useCart();

    const [searchTerm, setSearchTerm] = useState('');
    const { searchResults, setSearchResults } = useContext(SearchContext);
    const [isSearching, setIsSearching] = useState(false);
    const navigate = useNavigate();

    const [showCart, setShowCart] = useState(false);
    const [showLogin, setShowLogin] = useState(false);

    const { login, isLoggedIn, logout } = useAuth();
    const searchRef = useRef();


    const handleCartOpen = () => setShowCart(true);
    const handleCartClose = () => setShowCart(false);
    const handleLoginOpen = () => setShowLogin(true);
    const handleLoginClose = () => setShowLogin(false);
    const [loginUsername, setLoginUsername] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [registerUsername, setRegisterUsername] = useState('');
    const [registerEmail, setRegisterEmail] = useState('');
    const [registerPassword, setRegisterPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const handleLoginUsernameChange = (e) => setLoginUsername(e.target.value);
    const handleLoginPasswordChange = (e) => setLoginPassword(e.target.value);
    const handleRegisterUsernameChange = (e) => setRegisterUsername(e.target.value);
    const handleRegisterPasswordChange = (e) => setRegisterPassword(e.target.value);
    const handleConfirmPasswordChange = (e) => setConfirmPassword(e.target.value);
    const handleRegisterEmailChange = (e) => setRegisterEmail(e.target.value);

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        if (value.length >= 2) {
            setIsSearching(true);
        } else {
            setIsSearching(false);
            setSearchResults([]);
        }
    };

    const performSearch = async (term) => {
        setIsSearching(false); 
        const response = await fetch(`https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/search?q=${encodeURIComponent(term)}`);
        const data = await response.json();
        setSearchResults({ query: term, results: data });
        navigate(`/search?query=${encodeURIComponent(term)}`); 
    };


    useEffect(() => {
        if (searchTerm.length < 2) {
            setIsSearching(false);
            return;
        }

        const delayDebounce = setTimeout(async () => {
            try {
                const response = await fetch(`https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/search?q=${encodeURIComponent(searchTerm)}`);
                const data = await response.json();
                setSearchResults({ query: searchTerm, results: data });
            } catch (error) {
                console.error('Search error:', error);
            }
        }, 300);

        return () => clearTimeout(delayDebounce);
    }, [searchTerm, setSearchResults]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setIsSearching(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleSearchSubmit = async (e) => {
        e.preventDefault();
        if (!searchTerm.trim()) return;

        performSearch(searchTerm.trim());
    };

    const handleLoginSubmit = async () => {
        try {
            const response = await fetch('https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: loginUsername.trim().toLowerCase(),
                    password: loginPassword,
                }),
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                login(data);
                console.log('Login success:', data);
                handleLoginClose();
            } else {
                const errorData = await response.json();
                console.error('Login failed:', errorData);
                alert(`Login failed: ${errorData.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('An unexpected error occurred:', error);
            alert(`Login failed: ${error.message}`);
        }
    };


    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        if (registerPassword !== confirmPassword) {
            alert('Passwords do not match!');
            return;
        }
        try {
            const response = await fetch('https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: registerEmail,
                    username: registerUsername,
                    password: registerPassword,
                }),
            });
            if (!response.ok) {
                throw new Error(`Registration failed HTTP status: ${response.status}`);
            }
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                throw new TypeError('Failed to register: expected JSON response');
            }


            const data = await response.json();
            console.log('Registration success:', data);
            handleLoginClose();
        } catch (error) {
            console.error('Registration failed:', error);
        }
    };


    return (
        <div>
            <div className="logo-container" style={{ textAlign: 'center' }}>
                <img
                    src="/EXHAVENLOGO.png"
                    alt="ExHaven Logo"
                    style={{ maxWidth: '50%', height: 'auto' }}

                />
            </div>
            <Navbar className='navbar'>
                <Container>
                    <Navbar.Brand as={Link} to="/">ExHaven</Navbar.Brand>
                    <Nav className="me-auto">
                        <Nav.Link as={Link} to="/view-reptiles">Reptiles</Nav.Link>
                        <Nav.Link as={Link} to="/view-birds">Birds</Nav.Link>
                        <Nav.Link as={Link} to="/view-food">Pet Food</Nav.Link>
                        <Nav.Link as={Link} to="/view-products">Pet Products</Nav.Link>
                        <Nav.Link onClick={handleCartOpen}>Cart </Nav.Link>
                        <Nav.Link onClick={handleLoginOpen}>Login</Nav.Link>
                        <Nav.Link as={Link} to="/account-page">Account</Nav.Link>
                    </Nav>
                </Container>
                <div className="search-container" ref={searchRef} style={{ position: 'relative' }}>
                    <form onSubmit={handleSearchSubmit} style={{ display: 'flex' }}>
                        <input
                            type="text"
                            placeholder="Search Site..."
                            value={searchTerm}
                            onChange={handleSearchChange}
                            style={{ width: '200px' }}
                        />
                        <button type="submit">Search</button>
                    </form>
                    {isSearching && searchResults?.results?.length > 0 && (
                        <div className="search-results-dropdown">
                            {searchResults.results.map(item => (
                                <div key={item._id} onClick={() => navigate(`/search?query=${encodeURIComponent(item.name)}`)}>
                                    {item.name} - €{item.price}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </Navbar>
            <Modal show={showCart} onHide={handleCartClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Cart</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {cartItems.length > 0 ? (
                        cartItems.map((item) => (
                            <CartItem key={item._id} item={item} />
                        ))
                    ) : (
                        <p>Your cart is empty.</p>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCartClose} as={Link} to="/order-confirmation">
                        CheckOut
                    </Button>
                    <Button variant="secondary" onClick={handleCartClose}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal show={showLogin} onHide={handleLoginClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Login/Register</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {!isLoggedIn ? (
                        <div>
                            <div>
                                <h3>Login</h3>
                                <input type="text" placeholder="Username" value={loginUsername} onChange={handleLoginUsernameChange} />
                                <p></p>
                                <input type="password" placeholder="Password" value={loginPassword} onChange={handleLoginPasswordChange} />
                                <p></p>
                                <button onClick={handleLoginSubmit}>Login</button>
                            </div>
                            <p></p>
                            <div>
                                <h3>Register</h3>
                                <input type="text" placeholder="Email" value={registerEmail} onChange={handleRegisterEmailChange} />
                                <p></p>
                                <input type="text" placeholder="Username" value={registerUsername} onChange={handleRegisterUsernameChange} />
                                <p></p>
                                <input type="password" placeholder="Password" value={registerPassword} onChange={handleRegisterPasswordChange} />
                                <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={handleConfirmPasswordChange} />
                                <p></p>
                                <button type="button" onClick={handleRegisterSubmit}>Register</button>
                            </div>
                        </div>
                    ) : (
                        <button onClick={logout}>Logout</button>
                    )}
                    <p></p>

                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleLoginClose}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>

        </div>

    );
};

export default NavbarWithSearch;