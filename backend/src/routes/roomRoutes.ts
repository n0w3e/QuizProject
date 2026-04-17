import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  getRoomInfo,
  getRoomResults,
  startQuizInRoom,
} from '../controllers/roomController';

const router = Router();


router.use(authenticateToken);


router.get('/:roomCode', getRoomInfo);


router.get('/:roomCode/results', getRoomResults);


router.post('/:roomCode/start', startQuizInRoom);

export default router;
