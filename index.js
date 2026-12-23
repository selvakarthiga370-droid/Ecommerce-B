const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const app = express();
app.use(cors());
app.use(express.json());
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDb is connected');
  })
  .catch((err) => {
    console.log('MongoDb is not Connected', err);
  });

const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: { type: String, default: 'user' },
  phone: String,
  address: String
});

const CategorySchema = new mongoose.Schema({
  name: String,
  description: String,
  image: String,
  isTrending: { type: Boolean, default: true }
});

const ProductSchema = new mongoose.Schema({
  name: String,
  category: String,
  price: Number,
  discountedPrice: Number,
  offerPercentage: Number,
  ratings: Number,
  ratingUsers: Number,
  image: String,
  description: String,
  stock: Number
});

const OrderSchema = new mongoose.Schema({
  userId: String,
  customerName: String,
  customerEmail: String,
  phone: String,
  shippingAddress: String,
  paymentMethod: String,
  items: Array,
  totalAmount: Number,
  status: { type: String, default: 'Placed' },
  createdAt: { type: Date, default: Date.now }
});

const CartSchema = new mongoose.Schema({
  userId: { type: String, default: 'guest' },
  productId: String,
  name: String,
  category: String,
  price: Number,
  discountedPrice: Number,
  image: String,
  quantity: { type: Number, default: 1 }
});

const WishlistSchema = new mongoose.Schema({
  userId: { type: String, default: 'guest' },
  productId: String,
  name: String,
  category: String,
  price: Number,
  discountedPrice: Number,
  offerPercentage: Number,
  ratings: Number,
  ratingUsers: Number,
  stock: Number,
  image: String
});

const User = mongoose.model('User', UserSchema);
const Category = mongoose.model('Category', CategorySchema);
const Product1 = mongoose.model('Product1', ProductSchema);
const Order = mongoose.model('Order', OrderSchema);
const CartItem = mongoose.model('CartItem', CartSchema);
const WishlistItem = mongoose.model('WishlistItem', WishlistSchema);




app.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;

    if (!name || !email || !password) {
      return res.json({ success: false, message: 'Name, email, and password are required' });
    }

    const existing = await User.findOne({ email: email });
    if (existing) {
      return res.json({ success: false, message: 'Email is already registered' });
    }

    const user = await User.create({
      name: name,
      email: email,
      password: password,
      role: 'user',
      phone: phone || '',
      address: address || ''
    });

    res.json({
      success: true,
      message: 'Registration successful',
      user: user
    });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});


app.post('/user-login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email });
    if (!user || user.password !== password) {
      return res.json({ success: false, message: 'Invalid email or password' });
    }

    res.json({
      success: true,
      message: 'Login successful',
      user: user
    });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

// Admin Login
app.post('/admin-login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.json({ success: false, message: 'Email and password are required' });
    }

    const adminUser = await User.findOne({ email: email, role: 'admin' });
    if (adminUser && adminUser.password === password) {
      return res.json({
        success: true,
        message: 'Admin login successful',
        user: adminUser
      });
    }

    if (email === 'admin@shopmart.com' && password === 'admin123') {
      return res.json({
        success: true,
        message: 'Admin login successful',
        user: {
          _id: 'admin-default',
          name: 'ShopVibe Admin',
          email: 'admin@shopvibe.com',
          role: 'admin'
        }
      });
    }

    res.json({ success: false, message: 'Invalid admin credentials' });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});



app.get('/getCategories', async (req, res) => {
  try {
    let categories;
    if (req.query.trending === 'true') {
      categories = await Category.find({ isTrending: true });
    } else {
      categories = await Category.find();
    }
    res.json(categories);
  } catch (err) {
    res.json({ message: err.message });
  }
});

app.post('/addCategory', async (req, res) => {
  try {
    const category = await Category.create(req.body);
    res.json({ success: true, message: 'Category Added Successfully', data: category });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});



app.post('/addProducts', async (req, res) => {
  try {
    const prod = await Product1.create(req.body);
    res.json({
      success: true,
      message: 'Product Added Successfully',
      data: prod
    });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

app.get('/getProducts', async (req, res) => {
  try {
    const products = await Product1.find();
    res.json(products);
  } catch (err) {
    res.json({ message: err.message });
  }
});

app.get('/getProducts/:id', async (req, res) => {
  try {
    const product = await Product1.findById(req.params.id);
    if (!product) {
      return res.json({ message: 'Product Not Found' });
    }
    res.json(product);
  } catch (err) {
    res.json({ message: err.message });
  }
});

app.put('/updateProducts/:id', async (req, res) => {
  try {
    const product = await Product1.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json({ success: true, data: product });
  } catch (err) {
    res.json({ message: err.message });
  }
});

app.delete('/deleteProducts/:id', async (req, res) => {
  try {
    await Product1.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Product Deleted Successfully' });
  } catch (err) {
    res.json({ message: err.message });
  }
});



app.post('/orders', async (req, res) => {
  try {
    const order = await Order.create(req.body);
    res.json({
      success: true,
      message: 'Order placed successfully!',
      data: order
    });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

app.get('/orders', async (req, res) => {
  try {
    let orders;
    if (req.query.userId) {
      orders = await Order.find({ userId: req.query.userId });
    } else if (req.query.email) {
      orders = await Order.find({ customerEmail: req.query.email });
    } else {
      orders = await Order.find();
    }
    res.json(orders);
  } catch (err) {
    res.json({ message: err.message });
  }
});

app.put('/orders/:id', async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json({ success: true, data: order });
  } catch (err) {
    res.json({ message: err.message });
  }
});



app.get('/cart', async (req, res) => {
  try {
    const userId = req.query.userId || 'guest';
    const items = await CartItem.find({ userId: userId });
    res.json(items);
  } catch (err) {
    res.json({ message: err.message });
  }
});

app.post('/cart', async (req, res) => {
  try {
    const userId = req.body.userId || 'guest';
    const productId = req.body.productId;

    const existing = await CartItem.findOne({ userId: userId, productId: productId });
    if (existing) {
      existing.quantity = existing.quantity + (req.body.quantity || 1);
      await existing.save();
      return res.json({ success: true, data: existing });
    }

    const item = await CartItem.create({
      userId: userId,
      productId: productId,
      name: req.body.name,
      category: req.body.category,
      price: req.body.price,
      discountedPrice: req.body.discountedPrice,
      image: req.body.image,
      quantity: req.body.quantity || 1
    });
    res.json({ success: true, data: item });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

app.put('/cart/:id', async (req, res) => {
  try {
    const item = await CartItem.findByIdAndUpdate(
      req.params.id,
      { quantity: req.body.quantity },
      { new: true }
    );
    res.json({ success: true, data: item });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

app.delete('/cart/:id', async (req, res) => {
  try {
    if (req.params.id === 'clear') {
      const userId = req.query.userId || 'guest';
      await CartItem.deleteMany({ userId: userId });
      return res.json({ success: true, message: 'Cart cleared' });
    }
    await CartItem.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Item removed from cart' });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

// ================= WISHLIST ROUTES =================

app.get('/wishlist', async (req, res) => {
  try {
    const userId = req.query.userId || 'guest';
    const items = await WishlistItem.find({ userId: userId });
    res.json(items);
  } catch (err) {
    res.json({ message: err.message });
  }
});

app.post('/wishlist', async (req, res) => {
  try {
    const userId = req.body.userId || 'guest';
    const productId = req.body.productId;

    const existing = await WishlistItem.findOne({ userId: userId, productId: productId });
    if (existing) {
      return res.json({ success: true, data: existing });
    }

    const item = await WishlistItem.create({
      userId: userId,
      productId: productId,
      name: req.body.name,
      category: req.body.category,
      price: req.body.price,
      discountedPrice: req.body.discountedPrice,
      offerPercentage: req.body.offerPercentage,
      ratings: req.body.ratings,
      ratingUsers: req.body.ratingUsers,
      stock: req.body.stock,
      image: req.body.image
    });
    res.json({ success: true, data: item });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

app.delete('/wishlist/:id', async (req, res) => {
  try {
    await WishlistItem.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Removed from wishlist' });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on ${PORT} port`);
});