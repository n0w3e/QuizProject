import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { getUserHistory, updateUserProfile } from '../controllers/userController';

const router = Router();


router.use(authenticateToken);


router.get('/history', getUserHistory);


router.put('/profile', updateUserProfile);

export default router;
