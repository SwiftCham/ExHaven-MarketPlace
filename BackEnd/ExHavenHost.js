//imports
const express = require('express');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();
require('dotenv').config();
const port = process.env.PORT || 4000;
const bcrypt = require('bcryptjs');
const saltRounds = 10;
const jwt = require('jsonwebtoken');

//middelware dependencies
const corsOptions = {
    origin: 'http://localhost:3000',
    credentials: true,
};
app.use(cors(corsOptions));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.json());
/*app.use(session({
    secret: process.env.SESSION_SECRET || 'secret',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: 'auto', httpOnly: true }
}));*/

//database credentials
if (!process.env.DB_USERNAME || !process.env.DB_PASSWORD || !process.env.DB_HOSTNAME || !process.env.DB_DATABASE) {
    console.log('Error: Missing database credentials');
    process.exit(1);
} else {
    console.log('Database credentials found');
}
const username = process.env.DB_USERNAME;
const password = process.env.DB_PASSWORD;
const hostname = process.env.DB_HOSTNAME;
const database = process.env.DB_DATABASE;
const uri = `mongodb+srv://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${hostname}/${database}?retryWrites=true&w=majority`;

async function databaseConnection() {
    try {
        await mongoose.connect(uri);
        console.log('Mongo atlas connected');
    } catch (err) {
        console.log('Error:', err);
        process.exit(1);
    }
} databaseConnection();

//schemas
const userSchema = new mongoose.Schema({
    username: String,
    password: String,
    email: String,
    admin: { type: Boolean, default: false }
});

const reptileSchema = new mongoose.Schema({
    name: String,
    species: String,
    age: Number,
    price: Number,
    description: String,
    image: String,
    stock: Number
});

const birdSchema = new mongoose.Schema({
    name: String,
    species: String,
    age: Number,
    price: Number,
    description: String,
    image: String,
    stock: Number
});

const productSchema = new mongoose.Schema({
    name: String,
    price: Number,
    image: String,
    description: String,
    stock: Number
});

const foodSchema = new mongoose.Schema({
    name: String,
    price: Number,
    image: String,
    description: String,
    stock: Number
});

const orderSchema = new mongoose.Schema({
    username: String,
    products: Array,
    total: Number
});

//models for calling within routing
const UserModel = mongoose.model('User', userSchema);
const ReptileModel = mongoose.model('Reptile', reptileSchema);
const BirdModel = mongoose.model('Bird', birdSchema);
const ProductModel = mongoose.model('Product', productSchema);
const FoodModel = mongoose.model('Food', foodSchema);
const OrderModel = mongoose.model('Order', orderSchema);

//
//METHODS
//

async function isEmailUnique(email) {
    const user = await UserModel.findOne({ email: email });
    return !user;
}
const adminOnly = (req, res, next) => {
    console.log(req.session);
    if (req.session && req.session.isAdmin) {
        next();
    } else {
        res.status(403).send('Admin only');
    }
};

const generateToken = (user) => {
    try {
        return jwt.sign({
            userId: user._id,
            username: user.username,
            isAdmin: user.admin
        }, process.env.JWT_SECRET, { expiresIn: '6h' });
    } catch (err) {
        console.error('Error generating JWT:', err);
        throw err;
    };
};

    const authenticateToken = (req, res, next) => {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (token == null) return res.sendStatus(401);

        jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
            if (err) return res.sendStatus(403);

            req.user = user;
            next();
        });
    };


    app.get('/', (req, res) => {
        res.json({ message: 'Welcome to the ExHaven API', message2: 'Please use the https://exhaven-marketplace-backend-4a159014697f.herokuapp.com/api/endpoint to access the API' });
    });
    //GET Methods
    app.get('/api/getReptiles', async (req, res) => {
        try {
            const reptiles = await ReptileModel.find(); //querys mongodb for all reptiles
            res.send(reptiles);
        } catch (err) {
            console.log('Error:', err);
        } console.log("got reptile: " + req.body + " at " + Date.now());
    });

    app.get('/api/getBirds', async (req, res) => {
        try {
            const birds = await BirdModel.find(); //querys mongodb for all birds
            res.send(birds);
        } catch (err) {
            console.log('Error:', err);
        } console.log("got bird: " + req.body + " at " + Date.now());
    });

    app.get('/api/getProducts', async (req, res) => {
        try {
            const products = await ProductModel.find(); //querys mongodb for all products
            res.send(products);
        } catch (err) {
            console.log('Error:', err);
        } console.log("got product: " + req.body + " at " + Date.now());
    });

    app.get('/api/getFood', async (req, res) => {
        try {
            const food = await FoodModel.find(); //querys mongodb for all food
            res.send(food);
        } catch (err) {
            console.log('Error:', err);
        } console.log("got food: " + req.body + " at " + Date.now());
    });


    //POST Methods
    app.post('/api/addReptile', adminOnly, authenticateToken, async (req, res) => {
        try {
            const newReptile = new ReptileModel(req.body); //creates new reptile object
            const savedReptile = await newReptile.save(); //saves new reptile to mongodb
            res.status(201).send(savedReptile);
        } catch (err) {
            console.log('Error:', err);
        } console.log("added reptile: " + req.body + " at " + Date.now());
    });

    app.post('/api/addBird', adminOnly, authenticateToken, async (req, res) => {
        try {
            const newBird = new BirdModel(req.body); //creates new bird object
            const savedBird = await newBird.save(); //saves new bird to mongodb
            res.status(201).send(savedBird);
        } catch (err) {
            console.log('Error:', err);
        } console.log("added bird: " + req.body + " at " + Date.now());
    });

    app.post('/api/addProduct', adminOnly, authenticateToken, async (req, res) => {
        try {
            const newProduct = new ProductModel(req.body); //creates new product object
            const savedProduct = await newProduct.save(); //saves new product to mongodb
            res.status(201).send(savedProduct);
        } catch (err) {
            console.log('Error:', err);
        } console.log("added product: " + req.body + " at " + Date.now());
    });

    app.post('/api/addFood', adminOnly, authenticateToken, async (req, res) => {
        try {
            const newFood = new FoodModel(req.body); //creates new food object
            const savedFood = await newFood.save(); //saves new food to mongodb
            res.status(201).send(savedFood);
        } catch (err) {
            console.log('Error:', err);
        } console.log("added food: " + req.body + " at " + Date.now());
    });

    //PUT Methods
    app.put('/api/updateReptile/:id', adminOnly, authenticateToken, async (req, res) => {
        try {
            const updatedReptile = await ReptileModel.findByIdAndUpdate(
                req.params.id, //finds reptile by id
                req.body, //updates reptile with new data
                { new: true }
            ); if (!updatedReptile) {
                res.status(404).send('Reptile not found');
            }
            res.status(200).send(updatedReptile);
        } catch (err) {
            console.log('Error:', err);
        } console.log("updated reptile: " + req.body + " at " + Date.now());
    });

    app.put('/api/updateBird/:id', adminOnly, authenticateToken, async (req, res) => {
        try {
            const updatedBird = await BirdModel.findByIdAndUpdate(
                req.params.id, //finds bird by id
                req.body, //updates bird with new data
                { new: true }
            ); if (!updatedBird) {
                res.status(404).send('Bird not found');
            }
            res.status(200).send(updatedBird);
        } catch (err) {
            console.log('Error:', err);
        } console.log("updated bird: " + req.body + " at " + Date.now());
    });

    app.put('/api/updateProduct/:id', adminOnly, authenticateToken, async (req, res) => {
        try {
            const updatedProduct = await ProductModel.findByIdAndUpdate(
                req.params.id, //finds product by id
                req.body, //updates product with new data
                { new: true }
            ); if (!updatedProduct) {
                res.status(404).send('Product not found');
            }
            res.status(200).send(updatedProduct);
        } catch (err) {
            console.log('Error:', err);
        } console.log("updated product: " + req.body + " at " + Date.now());
    });

    app.put('/api/updateFood/:id', adminOnly, authenticateToken, async (req, res) => {
        try {
            const updatedFood = await FoodModel.findByIdAndUpdate(
                req.params.id, //finds food by id
                req.body, //updates food with new data
                { new: true }
            ); if (!updatedFood) {
                res.status(404).send('Food not found');
            }
            res.status(200).send(updatedFood);
        } catch (err) {
            console.log('Error:', err);
        } console.log("updated food: " + req.body + " at " + Date.now());
    });


    //DELETE Methods
    app.delete('/api/deleteReptile/:id', adminOnly, authenticateToken, async (req, res) => {
        try {
            const deletedReptile = await ReptileModel.findByIdAndDelete(
                req.params.id,
                req.body,
                { new: true }
            );
            if (!deletedReptile) {
                res.status(404).send('Reptile not found');
            }
            res.status(200).send(deletedReptile);
        } catch (err) {
            console.log('Error:', err);
        } console.log("deleted reptile: " + req.body + " at " + Date.now());
    });

    app.delete('/api/deleteBird/:id', adminOnly, authenticateToken, async (req, res) => {
        try {
            const deletedBird = await BirdModel.findByIdAndDelete(
                req.params.id,
                req.body,
                { new: true }
            );
            if (!deletedBird) {
                res.status(404).send('Bird not found');
            }
            res.status(200).send(deletedBird);
        } catch (err) {
            console.log('Error:', err);
        } console.log("deleted bird: " + req.body + " at " + Date.now());
    });

    app.delete('/api/deleteProduct/:id', adminOnly, authenticateToken, async (req, res) => {
        try {
            const deletedProduct = await ProductModel.findByIdAndDelete(
                req.params.id,
                req.body,
                { new: true }
            );
            if (!deletedProduct) {
                res.status(404).send('Product not found');
            }
            res.status(200).send(deletedProduct);
        } catch (err) {
            console.log('Error:', err);
        } console.log("deleted product: " + req.body + " at " + Date.now());
    });

    app.delete('/api/deleteFood/:id', adminOnly, authenticateToken, async (req, res) => {
        try {
            const deletedFood = await FoodModel.findByIdAndDelete(
                req.params.id,
                req.body,
                { new: true }
            );
            if (!deletedFood) {
                res.status(404).send('Food not found');
            }
            res.status(200).send(deletedFood);
        } catch (err) {
            console.log('Error:', err);
        } console.log("deleted food: " + req.body + " at " + Date.now());
    });

    //User registration
    app.post('/api/register', async (req, res) => {
        try {
            const { username, password, email } = req.body;

            if (!(await isEmailUnique(email))) {
                return res.status(400).send('Email already in use');
            }

            const hashedPassword = await bcrypt.hash(password, saltRounds);

            const newUser = new UserModel({ username, password: hashedPassword, email });
            const savedUser = await newUser.save();
            const token = generateToken(savedUser);
            res.cookie('token', token, { httpOnly: true, sameSite: 'strict' });

            res.status(201).send({ userId: savedUser._id });
        } catch (err) {
            console.error('Error:', err);
            res.status(500).send('Internal server error');
        }
    });

    app.post('/api/login', async (req, res) => {
        try {
            const { username, password } = req.body;
            const trimmedUsername = username.trim().toLowerCase();
            const trimmedPassword = password.trim();

            const user = await UserModel.findOne({ username: trimmedUsername });

            if (user && await bcrypt.compare(trimmedPassword, user.password)) {
                const token = generateToken(user);
                res.cookie('token', token, { 
                    httpOnly: true, 
                    sameSite: 'lax', 
                    secure: false });

                res.json({ message: 'Login successful', isAdmin: user.admin });
            } else {
                res.status(401).json({ error: 'Invalid credentials' });
            }
        } catch (err) {
            console.error('Error during login:', err);
            res.status(500).json({ error: 'Internal server error', message: err.message });
        }
    });
    app.get('/api/logout', (req, res) => {
        res.clearCookie('token');
        res.json({ message: 'Logged out' });
    });


    //PORT
    const server = app.listen(port, () => {
        console.log(`Server running on port ${port}`);
    });

    const shutdown = () => {
        console.log('Shutting down server...');
        server.close(() => { // Close the server
            console.log('Server shut down.');
        });

        // If server hasn't finished in 10 seconds, shut down process forcefully
        setTimeout(() => {
            console.error('Forcing server shutdown...');
            process.exit(1); // Force shutdown
        }, 10000);
    };

    process.on('SIGINT', shutdown); // Listen for interrupt signal (Ctrl+C)
    process.on('SIGTERM', shutdown); // Listen for terminate signal (kill)

