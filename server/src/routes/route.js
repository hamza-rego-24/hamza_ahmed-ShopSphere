import express from 'express';
import { checkUser, insertUser, searchUser, logoutUser, resetPassword } from '../controllers/userCon.js';
import { getCart, addCart, addCartQuantity, subtractCartQuantity, deleteCartItem, checkout } from '../controllers/CartCon.js';
import { getProducts, getProduct, getRelatedProducts } from '../controllers/ProductCon.js';
import { getOrders } from '../controllers/OrdersCon.js';
import { createProduct, deleteClients, deleteOrders, deleteProducts, getClientsAll, getClientsNum, getOrdersAll, getOrdersNum, getProductsAll, getProductsNum } from '../controllers/AdminCon.js';
import { addReview, getReviews } from '../controllers/ReviewCon.js';
import upload from '../middleware/upload.js';
const router = express.Router();

router.post('/login', (req, res) => {
    checkUser(req, res);
})

router.get('/profile', (req, res) => {
    searchUser(req, res)
})

router.post('/sign-up', (req, res) => {
    insertUser(req, res)
})

router.post('/logout', (req, res) => {
    logoutUser(req, res)
})

router.post('/reset-password', (req, res) => {
    resetPassword(req, res)
})

router.get('/products', (req, res) => {
    getProducts(req, res);
})

router.get('/product', (req, res) => {
    getProduct(req, res);
})

router.get('/related', (req, res) => {
    getRelatedProducts(req, res);
})

router.get('/cart', (req, res) => {
    getCart(req, res);
})

router.post('/addToCart', (req, res) => {
    addCart(req, res);
})

router.patch('/cart-add-quantity', (req, res) => {
    addCartQuantity(req, res);
})

router.patch('/cart-sub-quantity', (req, res) => {
    subtractCartQuantity(req, res);
})

router.delete('/delete-cartItem/:id', (req, res) => {
    deleteCartItem(req, res);
})

router.post('/cart-checkout', (req, res) => {
    checkout(req, res);
})

router.get('/orders', (req, res) => {
    getOrders(req, res);
})

router.get('/clients-num', (req, res) => {
    getClientsNum(req, res);
})

router.get('/products-num', (req, res) => {
    getProductsNum(req, res);
})

router.get('/orders-num', (req, res) => {
    getOrdersNum(req, res);
})

router.get('/clients-all', (req, res) => {
    getClientsAll(req, res);
})

router.get('/products-all', (req, res) => {
    getProductsAll(req, res);
})

router.get('/orders-all', (req, res) => {
    getOrdersAll(req, res);
})

router.delete('/clients-delete/:id', (req, res) => {
    deleteClients(req, res);
})

router.delete('/products-delete/:id', (req, res) => {
    deleteProducts(req, res);
})

router.delete('/orders-delete/:id', (req, res) => {
    deleteOrders(req, res);
})

// Admin - Add Product
router.post('/products-add', upload.single('image'), (req, res) => {
    createProduct(req, res);
})

// Review routes
router.post('/reviews', (req, res) => {
    addReview(req, res);
})

router.get('/reviews/:productId', (req, res) => {
    getReviews(req, res);
})

export default router;

