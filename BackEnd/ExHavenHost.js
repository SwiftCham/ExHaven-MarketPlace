const express = require('express');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const mongoose = require('mongoose');
const session = require('express-session');
const app = express();
require('dotenv').config();
const port = process.env.PORT || 4000;
const bcrypt = require('bcryptjs');
const saltRounds = 10;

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
app.use(session({
    secret: process.env.SESSION_SECRET || 'secret',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: 'auto', httpOnly: false }
}));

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
    type: { type: String, default: 'reptile' },
    stock: Number
    
});

const birdSchema = new mongoose.Schema({
    name: String,
    species: String,
    age: Number,
    price: Number,
    description: String,
    image: String,
    type: { type: String, default: 'bird' },
    stock: Number
});

const productSchema = new mongoose.Schema({
    name: String,
    price: Number,
    image: String,
    description: String,
    type: { type: String, default: 'product' },
    stock: Number
});

const foodSchema = new mongoose.Schema({
    name: String,
    price: Number,
    image: String,
    description: String,
    type: { type: String, default: 'food' },
    stock: Number
});

const orderSchema = new mongoose.Schema({
    username: String,
    products: [{
        productId: mongoose.Schema.Types.ObjectId,
        quantity: Number
    }],
    address: {
        addressLine1: String,
        addressLine2: String,
        city: String,
        state: String,
        postCode: String,
        country: String
    },
    email: String,
    total: Number,
    timeOfPurchase: Date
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

const getRandomDocuments = async (model, count) => {
  const totalCount = await model.countDocuments();
  const randomIndexes = [];
  while (randomIndexes.length < count) {
    const randomIndex = Math.floor(Math.random() * totalCount);
    if (!randomIndexes.includes(randomIndex)) {
      randomIndexes.push(randomIndex);
    }
  }
  const randomDocuments = await Promise.all(
    randomIndexes.map(randomIndex =>
      model.findOne().skip(randomIndex)
    )
  );
  return randomDocuments.filter(doc => doc !== null);
};

app.get('/api/getCarouselItems', async (req, res) => {
  try {
    const countPerCategory = 1;

    const reptiles = await getRandomDocuments(ReptileModel, countPerCategory);
    const birds = await getRandomDocuments(BirdModel, countPerCategory);
    const products = await getRandomDocuments(ProductModel, countPerCategory);
    const foods = await getRandomDocuments(FoodModel, countPerCategory);

    const combinedItems = [...reptiles, ...birds, ...products, ...foods];
    combinedItems.sort(() => Math.random() - 0.5);

    res.json(combinedItems);
  } catch (error) {
    console.error('Error fetching carousel items:', error);
    res.status(500).send('Internal server error');
  }
});

app.get('/api/search', async (req, res) => {
    const searchQuery = req.query.q;
    const regex = new RegExp(searchQuery, 'i'); 

    try {
        const reptiles = await ReptileModel.find({ name: regex }).exec();
        const birds = await BirdModel.find({ name: regex }).exec();
        const foods = await FoodModel.find({ name: regex }).exec();
        const products = await ProductModel.find({ name: regex }).exec();
        const combinedResults = [...reptiles, ...birds, ...foods, ...products];

        res.json(combinedResults);
    } catch (err) {
        console.error('Error during search:', err);
        res.status(500).send('Internal server error');
    }
});

// Get user information endpoint
app.get('/api/user', async (req, res) => {
    console.log('Received request for user data with session:', req.session);
    if (!req.session.userId) {
        console.log('No user ID in session');
        return res.status(401).send('Unauthorized');
    }
    try {
        const user = await UserModel.findById(req.session.userId);
        if (!user) {
            console.log('User not found for ID:', req.session.userId);
            return res.status(404).send('User not found');
        }
        console.log('User found:', user);
        res.json({ user: { username: user.username, email: user.email, admin: user.admin } });
    } catch (error) {
        console.error('Error fetching user data:', error);
        res.status(500).send('Internal server error');
    }
});



//POST Methods
app.post('/api/addReptile', async (req, res) => {
    try {
        const newReptile = new ReptileModel(req.body); //creates new reptile object
        const savedReptile = await newReptile.save(); //saves new reptile to mongodb
        res.status(201).send(savedReptile);
    } catch (err) {
        console.log('Error:', err);
    } console.log("added reptile: " + req.body + " at " + Date.now());
});

app.post('/api/addBird', async (req, res) => {
    try {
        const newBird = new BirdModel(req.body); //creates new bird object
        const savedBird = await newBird.save(); //saves new bird to mongodb
        res.status(201).send(savedBird);
    } catch (err) {
        console.log('Error:', err);
    } console.log("added bird: " + req.body + " at " + Date.now());
});

app.post('/api/addProduct', async (req, res) => {
    try {
        const newProduct = new ProductModel(req.body); //creates new product object
        const savedProduct = await newProduct.save(); //saves new product to mongodb
        res.status(201).send(savedProduct);
    } catch (err) {
        console.log('Error:', err);
    } console.log("added product: " + req.body + " at " + Date.now());
});

app.post('/api/addFood', async (req, res) => {
    try {
        const newFood = new FoodModel(req.body); //creates new food object
        const savedFood = await newFood.save(); //saves new food to mongodb
        res.status(201).send(savedFood);
    } catch (err) {
        console.log('Error:', err);
    } console.log("added food: " + req.body + " at " + Date.now());
});

//PUT Methods
app.put('/api/updateReptile/:id', async (req, res) => {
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

app.put('/api/updateBird/:id', async (req, res) => {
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

app.put('/api/updateProduct/:id', async (req, res) => {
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

app.put('/api/updateFood/:id', async (req, res) => {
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

app.put('/api/update-user-details', async (req, res) => {
    if (!req.session.userId) {
        console.log('Update failed: User not authenticated');
        return res.status(401).send('User not authenticated');
    }

    try {
        const { username, email, password, newPassword } = req.body;
        console.log(`Attempting to update user details for user ID: ${req.session.userId}`);

        const user = await UserModel.findById(req.session.userId);
        if (!user) {
            console.log('Update failed: User not found');
            return res.status(404).send('User not found');
        }

        // Log current and new passwords
        console.log(`Current password from the request: ${password}`);
        console.log(`New password from the request: ${newPassword}`);

        if (password && newPassword) {
            // Check if the current password is correct
            const isMatch = await bcrypt.compare(password, user.password);
            console.log(`Password match: ${isMatch}`);
            
            if (isMatch) {
                // Hash the new password
                const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);
                console.log(`New hashed password: ${hashedNewPassword}`);
                
                // Update the password
                user.password = hashedNewPassword;
                
                // Mark the password as modified
                user.markModified('password');

                console.log('Password update successful');
            } else {
                console.log('Update failed: Current password is incorrect');
                return res.status(403).send('Current password is incorrect');
            }
        }

        // Update username and email
        user.username = username || user.username;
        user.email = email || user.email;

        // Save the updated user
        await user.save();
        
        console.log(`User details updated successfully for user ID: ${user._id}`);
        res.json({ message: 'User details updated successfully', username: user.username, email: user.email });
    } catch (error) {
        console.error('Error updating user details:', error);
        res.status(500).send('Failed to update user details');
    }
});

//DELETE Methods
app.delete('/api/deleteReptile/:id', async (req, res) => {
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

app.delete('/api/deleteBird/:id', async (req, res) => {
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

app.delete('/api/deleteProduct/:id', async (req, res) => {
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

app.delete('/api/deleteFood/:id', async (req, res) => {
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

        res.status(201).send({ userId: savedUser._id, message: "Registration successful" });
    } catch (err) {
        console.error('Error:', err);
        res.status(500).send('Internal server error');
    }
});
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        console.log('Login attempt:', { username });

        const user = await UserModel.findOne({ username: new RegExp('^' + username.trim() + '$', 'i') });
        console.log('User found:', user ? user.username : 'No user found with that username');

        if (user) {
            const passwordMatch = await bcrypt.compare(password, user.password);
            console.log('Password match:', passwordMatch);

            if (passwordMatch) {
                req.session.userId = user._id;
                req.session.username = user.username;
                req.session.isAdmin = user.admin;

                console.log('Login successful for user:', user.username);
                res.json({ message: 'Login successful', isAdmin: user.admin });
            } else {
                console.log('Invalid credentials for user:', user.username);
                res.status(401).send('Invalid credentials');
            }
        } else {
            console.log('Login failed: no such user found');
            res.status(401).send('Invalid credentials');
        }
    } catch (err) {
        console.error('Error during login:', err);
        res.status(500).send('Internal server error');
    }
});

app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Session destruction error:', err);
            return res.status(500).send('Could not log out, server error');
        }
        res.clearCookie('connect.sid'); // the name of the cookie where express stores its session id
        res.json({ message: 'Logged out successfully' });
    });
});


app.post('/api/add-to-cart', (req, res) => {
  const { item } = req.body;
  if (!req.session.cart) {
    req.session.cart = [];
  }
  
  const existingItemIndex = req.session.cart.findIndex(i => i._id === item._id);
  if (existingItemIndex > -1) {
    req.session.cart[existingItemIndex].quantity += 1;
  } else {
    item.quantity = 1;
    req.session.cart.push(item);
  }
  
  res.json({ cart: req.session.cart });
});

app.post('/api/remove-from-cart', (req, res) => {
  const { itemId } = req.body;
  req.session.cart = req.session.cart.filter(item => item._id !== itemId);
  res.json({ cart: req.session.cart });
});

app.post('/api/subtract-from-cart', (req, res) => {
    const { itemId } = req.body;
    if (req.session.cart) {
        const itemIndex = req.session.cart.findIndex(item => item._id === itemId);
        if (itemIndex > -1) {
            req.session.cart[itemIndex].quantity -= 1;
            if (req.session.cart[itemIndex].quantity <= 0) {
                req.session.cart.splice(itemIndex, 1); // Remove item if quantity is 0
            }
        }
        res.json({ cart: req.session.cart });
    } else {
        res.status(400).send('Cart not found');
    }
});


app.get('/api/get-cart', (req, res) => {
  res.json({ cart: req.session.cart || [] });
});

app.post('/api/clear-cart', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).send('User not authenticated');
    }

    req.session.cart = [];

    UserModel.findByIdAndUpdate(req.session.userId, { $set: { cart: [] } }, { new: true })
        .then(() => {
            res.json({ message: 'Cart cleared successfully', cart: req.session.cart });
        })
        .catch(error => {
            console.error('Error clearing the cart:', error);
            res.status(500).send('Failed to clear the cart');
        });
});

app.post('/api/process-order', async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { username, items, address, email } = req.body;

        if (!username || !items || !address || !email) {
            throw new Error('Missing required fields');
        }

        const order = new OrderModel({
            username: username,
            products: items.map(item => ({ productId: item._id, quantity: item.quantity })),
            address: address,
            email: email,
            total: req.body.total,
            timeOfPurchase: new Date().toISOString()
        });

        for (const item of items) {
            let product;
            if (item.type === 'reptile') {
                product = await ReptileModel.findById(item._id).session(session);
            } else if (item.type === 'bird') {
                product = await BirdModel.findById(item._id).session(session);
            }else if (item.type === 'food') {
                product = await FoodModel.findById(item._id).session(session);
            } else if (item.type === 'product') {
                product = await ProductModel.findById(item._id).session(session);
            }
            
            if (!product) {
                throw new Error('Product not found');
            }
            if (product.stock < item.quantity) {
                throw new Error(`Not enough stock for ${product.name}`);
            }
            product.stock -= item.quantity;
            await product.save({ session });
        }
        await order.save({ session });
        await session.commitTransaction();
        session.endSession();

        res.status(201).json({ message: 'Order processed successfully', orderId: order._id });
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        console.error('Order processing failed:', error);
        res.status(500).json({ error: 'Order processing failed' });
    }
});

// GET Method to fetch all orders
app.get('/api/getOrders', async (req, res) => {
    if (!req.session.isAdmin) {
        return res.status(403).send('Access denied');
    }

    try {
        const orders = await OrderModel.find().populate('products.productId');
        res.json(orders);
    } catch (error) {
        console.error('Failed to fetch orders:', error);
        res.status(500).send('Internal server error');
    }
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
