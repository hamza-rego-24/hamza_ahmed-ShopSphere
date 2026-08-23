import express from 'express';
import { checkUser, insertPlayer, insertManager, searchUser } from '../controllers/userCon.js';
const router = express.Router();
router.post('/login', (req, res) => {
    checkUser(req, res);
});
router.get('/profile', (req, res) => {
    searchUser(req, res);
});
router.post('/sign-up/player', (req, res) => {
    insertPlayer(req, res);
});
router.post('/sign-up/manager', (req, res) => {
    insertManager(req, res);
});
export default router;
//# sourceMappingURL=route.js.map