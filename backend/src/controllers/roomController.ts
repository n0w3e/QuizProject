import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';


export const getRoomInfo = async (req: AuthRequest, res: Response) => {
  try {
    const roomCode = Array.isArray(req.params.roomCode) ? req.params.roomCode[0] : req.params.roomCode;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Требуется авторизация',
        },
      });
    }

    const room = await prisma.room.findUnique({
      where: { code: roomCode },
      include: {
        quiz: {
          include: {
            questions: {
              include: {
                options: true,
              },
              orderBy: {
                order: 'asc',
              },
            },
          },
        },
        participations: {
          where: {
            isRemoved: false,
          },
          include: {
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'ROOM_NOT_FOUND',
          message: 'Комната не найдена',
        },
      });
    }

    res.json({
      success: true,
      room: {
        id: room.id,
        code: room.code,
        status: room.status,
        quiz: room.quiz,
        participants: room.participations.map((p) => ({
          userId: p.user.id,
          userName: p.user.name,
        })),
      },
    });
  } catch (error) {
    console.error('Error fetching room info:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка получения информации о комнате',
      },
    });
  }
};


export const getRoomResults = async (req: AuthRequest, res: Response) => {
  try {
    const roomCode = Array.isArray(req.params.roomCode) ? req.params.roomCode[0] : req.params.roomCode;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Требуется авторизация',
        },
      });
    }

    const room = await prisma.room.findUnique({
      where: { code: roomCode },
      include: {
        quiz: true,
        participations: {
          where: {
            isRemoved: false,
          },
          include: {
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: [
            { correctAnswers: 'desc' },
            { completedAt: 'asc' },
          ],
        },
      },
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'ROOM_NOT_FOUND',
          message: 'Комната не найдена',
        },
      });
    }

    
    const results = room.participations.map((p, index) => {
      const totalTime = p.completedAt && p.joinedAt
        ? Math.floor((p.completedAt.getTime() - p.joinedAt.getTime()) / 1000)
        : 0;

      return {
        userId: p.user.id,
        userName: p.user.name,
        score: p.score,
        totalQuestions: p.totalQuestions,
        correctAnswers: p.correctAnswers,
        totalTime,
        rank: index + 1,
      };
    });

    
    const myParticipation = room.participations.find((p) => p.userId === userId);

    res.json({
      success: true,
      quizId: room.quizId,
      results,
      myParticipationId: myParticipation?.id,
    });
  } catch (error) {
    console.error('Error fetching room results:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка получения результатов комнаты',
      },
    });
  }
};


export const startQuizInRoom = async (req: AuthRequest, res: Response) => {
  try {
    const roomCode = Array.isArray(req.params.roomCode) ? req.params.roomCode[0] : req.params.roomCode;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Требуется авторизация',
        },
      });
    }

    const room = await prisma.room.findUnique({
      where: { code: roomCode },
      include: {
        participations: {
          where: {
            isRemoved: false,
          },
        },
      },
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'ROOM_NOT_FOUND',
          message: 'Комната не найдена',
        },
      });
    }

    
    const hostParticipation = room.participations.find((p) => p.userId === userId);
    if (!hostParticipation) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Только хост может начать квиз',
        },
      });
    }

    
    await prisma.room.update({
      where: { id: room.id },
      data: {
        status: 'IN_PROGRESS',
        startedAt: new Date(),
      },
    });

    res.json({
      success: true,
      message: 'Квиз начат',
    });
  } catch (error) {
    console.error('Error starting quiz in room:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка начала квиза',
      },
    });
  }
};
