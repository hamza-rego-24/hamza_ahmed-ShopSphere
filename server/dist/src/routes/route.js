import express from 'express';
import { checkUser, insertUser, searchUser } from '../controllers/userCon.js';
import { getCart, addCart, addCartQuantity, subtractCartQuantity, deleteCartItem } from '../controllers/CartCon.js';
import { getProducts, getProduct, getRelatedProducts } from '../controllers/ProductCon.js';
const router = express.Router();
router.post('/login', (req, res) => {
    checkUser(req, res);
});
router.get('/profile', (req, res) => {
    searchUser(req, res);
});
router.post('/sign-up', (req, res) => {
    insertUser(req, res);
});
router.get('/products', (req, res) => {
    getProducts(req, res);
});
router.get('/product', (req, res) => {
    getProduct(req, res);
});
router.get('/related', (req, res) => {
    getRelatedProducts(req, res);
});
router.get('/cart', (req, res) => {
    getCart(req, res);
});
router.post('/addToCart', (req, res) => {
    addCart(req, res);
});
router.patch('/cart-add-quantity', (req, res) => {
    addCartQuantity(req, res);
});
router.patch('/cart-sub-quantity', (req, res) => {
    subtractCartQuantity(req, res);
});
router.delete('/delete-cartItem/:id', (req, res) => {
    deleteCartItem(req, res);
});
export default router;
