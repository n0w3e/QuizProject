import { Router } from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import {
  addQuestion,
  updateQuestion,
  deleteQuestion,
} from '../controllers/questionController';

const router = Router();


router.use(authenticateToken);
router.use(requireRole(['ORGANIZER']));


router.post('/quizzes/:quizId/questions', addQuestion);


router.put('/questions/:id', updateQuestion);


router.delete('/questions/:id', deleteQuestion);

export default router;
