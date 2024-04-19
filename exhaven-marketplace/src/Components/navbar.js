// NavbarWithSearch.js
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from 'react-bootstrap/esm/Navbar';
import Nav from 'react-bootstrap/esm/Nav';
import Container from 'react-bootstrap/Container';
import { Carousel } from 'react-bootstrap';
import { Modal, Button } from 'react-bootstrap';
import { useCart } from './cart-context';
import { useAuth } from './AuthContext';

// import logo from '/EXHAVENLOGO.png';

const CartItem = ({ item }) => {
    const { subtractFromCart, removeFromCart } = useCart();

    return (
        <div className="cart-item">
            <span>{item.name} - Qty: {item.quantity}</span>
            <button onClick={() => subtractFromCart(item)}>-</button>
            <button onClick={() => removeFromCart(item)}>Remove</button>
        </div>
    );
};

const NavbarWithSearch = () => {

    const { cartItems } = useCart();

    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    const [showCart, setShowCart] = useState(false);
    const [showLogin, setShowLogin] = useState(false);

    const { login, isLoggedIn, logout } = useAuth();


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

    const handleSearchChange = (e) => { // Updates the search term when the user types in the search box
        setSearchTerm(e.target.value);  //updates search term
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        navigate(`/search?query=${encodeURIComponent(searchTerm)}`);
    };

    const handleLoginSubmit = async () => {
        try {
            const response = await fetch('https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: loginUsername,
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
                let errorData = 'Login failed: Unknown error';
                if (response.headers.get('content-type')?.includes('application/json')) {
                    errorData = await response.json();
                }
                console.error('Login failed:', errorData);
            }
        } catch (error) {
            console.error('An unexpected error occurred:', error);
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
                <form onSubmit={handleSearchSubmit}>
                    <input
                        type="text"
                        placeholder="Search Site..."
                        value={searchTerm}
                        onChange={handleSearchChange}
                    />
                    <button type="submit">Search</button>
                </form>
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