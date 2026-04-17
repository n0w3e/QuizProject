import { Router } from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import {
  createQuiz,
  getQuizzes,
  getAllQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  startQuiz,
  getPublicRooms,
  submitSoloQuiz,
  createRoomAsParticipant,
  getQuizResult,
} from '../controllers/quizController';

const router = Router();


router.use(authenticateToken);


router.get('/public-rooms', getPublicRooms);


router.get('/all', getAllQuizzes);


router.post('/:id/solo', submitSoloQuiz);


router.post('/:id/create-room', createRoomAsParticipant);


router.get('/:quizId/result/:participationId', getQuizResult);


router.get('/:id', getQuizById);


router.use(requireRole(['ORGANIZER']));


router.post('/', createQuiz);


router.get('/', getQuizzes);


router.put('/:id', updateQuiz);


router.delete('/:id', deleteQuiz);


router.post('/:id/start', startQuiz);

export default router;
