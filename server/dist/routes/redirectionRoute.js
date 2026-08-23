import express from 'express';
import { checkSession, serveLogin, serveDashboard, serveSignUp } from '../controllers/redirectionCon.js';
const route = express.Router();
route.get('/', (req, res) => {
    checkSession(req, res);
});
route.get('/dashboard', (req, res) => {
    serveDashboard(req, res);
});
route.get('/login', (req, res) => {
    serveLogin(req, res);
});
route.get('/register', (req, res) => {
    return res.redirect('/sign-up');
});
route.get('/sign-up', (req, res) => {
    serveSignUp(req, res);
});
export default route;
//# sourceMappingURL=redirectionRoute.js.map