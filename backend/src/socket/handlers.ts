import { Server, Socket } from 'socket.io';
import { prisma } from '../lib/prisma';
import {
  RoomData,
  ParticipantData,
  JoinRoomPayload,
  ShowQuestionPayload,
  SubmitAnswerPayload,
  RemoveParticipantPayload,
  EndQuizPayload,
} from '../types/socket';


const activeRooms = new Map<string, RoomData>();

export function setupSocketHandlers(io: Server) {
  io.on('connection', (socket: Socket) => {
    console.log('Client connected:', socket.id);

    
    socket.on('join-room', async (payload: JoinRoomPayload) => {
      try {
        const { roomCode, userId, userName } = payload;

        
        const dbRoom = await prisma.room.findUnique({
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
                user: true,
              },
            },
          },
        });

        if (!dbRoom) {
          socket.emit('error', {
            code: 'ROOM_NOT_FOUND',
            message: 'Комната не найдена',
          });
          return;
        }

        
        let room = activeRooms.get(roomCode);
        if (!room) {
          
          const hostId = dbRoom.quiz.creatorId;
          
          room = {
            id: dbRoom.id,
            code: roomCode,
            quizId: dbRoom.quizId,
            hostId,
            participants: new Map(),
            currentQuestionIndex: -1,
            status: dbRoom.status === 'WAITING' ? 'waiting' : dbRoom.status === 'IN_PROGRESS' ? 'in_progress' : 'completed',
            blacklist: new Set(dbRoom.participations.filter(p => p.isRemoved).map(p => p.userId)),
          };
          activeRooms.set(roomCode, room);
        }

        
        if (room.blacklist.has(userId)) {
          socket.emit('error', {
            code: 'PARTICIPANT_REMOVED',
            message: 'Вы были удалены из этой комнаты',
          });
          return;
        }

        
        if (room.participants.has(userId)) {
          
          const existingParticipant = room.participants.get(userId)!;
          existingParticipant.socketId = socket.id;
          socket.join(roomCode);
          
          
          socket.emit('room-state', {
            status: dbRoom.status,
            participants: Array.from(room.participants.values()).map(p => ({
              userId: p.userId,
              userName: p.userName,
              isHost: p.isHost,
            })),
            quizId: room.quizId,
            hostId: room.hostId,
          });
          
          console.log(`User ${userName} reconnected to room ${roomCode}`);
          return;
        }

        
        if (room.participants.size >= 5) {
          socket.emit('error', {
            code: 'ROOM_FULL',
            message: 'Комната заполнена (максимум 5 участников)',
          });
          return;
        }

        
        const participant: ParticipantData = {
          userId,
          userName,
          socketId: socket.id,
          isHost: userId === room.hostId,
        };

        room.participants.set(userId, participant);
        socket.join(roomCode);

        
        let participation = await prisma.quizParticipation.findFirst({
          where: {
            userId,
            roomId: room.id,
          },
        });

        
        if (!participation) {
          participation = await prisma.quizParticipation.create({
            data: {
              userId,
              quizId: room.quizId,
              roomId: room.id,
              totalQuestions: dbRoom.quiz.questions.length,
            },
          });
        }

        
        socket.emit('room-state', {
          status: dbRoom.status,
          participants: Array.from(room.participants.values()).map(p => ({
            userId: p.userId,
            userName: p.userName,
            isHost: p.isHost,
          })),
          quizId: room.quizId,
          hostId: room.hostId,
        });

        
        io.to(roomCode).emit('participant-joined', {
          participant: {
            userId: participant.userId,
            userName: participant.userName,
            isHost: participant.isHost,
          },
          totalParticipants: room.participants.size,
        });

        console.log(`User ${userName} joined room ${roomCode}`);
      } catch (error) {
        console.error('Error joining room:', error);
        socket.emit('error', {
          code: 'INTERNAL_ERROR',
          message: 'Ошибка подключения к комнате',
        });
      }
    });

    
    socket.on('start-quiz', async (payload: { roomCode: string }) => {
      try {
        const { roomCode } = payload;

        const room = activeRooms.get(roomCode);
        if (!room) {
          socket.emit('error', {
            code: 'ROOM_NOT_FOUND',
            message: 'Комната не найдена',
          });
          return;
        }

        
        const participant = Array.from(room.participants.values()).find(
          (p) => p.socketId === socket.id
        );

        if (!participant || !participant.isHost) {
          socket.emit('error', {
            code: 'FORBIDDEN',
            message: 'Только хост может начать квиз',
          });
          return;
        }

        
        const quiz = await prisma.quiz.findUnique({
          where: { id: room.quizId },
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
        });

        if (!quiz || quiz.questions.length === 0) {
          socket.emit('error', {
            code: 'NOT_FOUND',
            message: 'Квиз не найден или не содержит вопросов',
          });
          return;
        }

        
        room.status = 'in_progress';
        await prisma.room.update({
          where: { id: room.id },
          data: {
            status: 'IN_PROGRESS',
            startedAt: new Date(),
          },
        });

        
        const firstQuestion = quiz.questions[0];
        const questionForParticipants = {
          id: firstQuestion.id,
          text: firstQuestion.text,
          type: firstQuestion.type,
          imageUrl: firstQuestion.imageUrl,
          timeLimit: firstQuestion.timeLimit,
          options: firstQuestion.options.map((opt) => ({
            id: opt.id,
            text: opt.text,
            order: opt.order,
          })),
        };

        io.to(roomCode).emit('quiz-started', {
          question: questionForParticipants,
          questionNumber: 1,
          totalQuestions: quiz.questions.length,
        });

        console.log(`Quiz started in room ${roomCode}`);
      } catch (error) {
        console.error('Error starting quiz:', error);
        socket.emit('error', {
          code: 'INTERNAL_ERROR',
          message: 'Ошибка начала квиза',
        });
      }
    });

    
    socket.on('submit-answer', async (payload: SubmitAnswerPayload) => {
      try {
        const { roomCode, questionId, answerIds, userId } = payload;
        
        console.log('=== SUBMIT ANSWER ===');
        console.log('Payload:', { roomCode, questionId, answerIds, userId });

        const room = activeRooms.get(roomCode);
        if (!room) {
          socket.emit('error', {
            code: 'ROOM_NOT_FOUND',
            message: 'Комната не найдена',
          });
          return;
        }

        
        const participation = await prisma.quizParticipation.findFirst({
          where: {
            userId,
            roomId: room.id,
          },
        });

        if (!participation) {
          socket.emit('error', {
            code: 'NOT_FOUND',
            message: 'Участие не найдено',
          });
          return;
        }

        
        const question = await prisma.question.findUnique({
          where: { id: questionId },
          include: {
            options: true,
          },
        });

        if (!question) {
          socket.emit('error', {
            code: 'NOT_FOUND',
            message: 'Вопрос не найден',
          });
          return;
        }

        
        const correctOptionIds = question.options
          .filter((opt) => opt.isCorrect)
          .map((opt) => opt.id);

        console.log('Correct option IDs:', correctOptionIds);
        console.log('User answer IDs:', answerIds);

        
        const isAnswerCorrect =
          answerIds.length > 0 &&
          answerIds.length === correctOptionIds.length &&
          answerIds.every((id) => correctOptionIds.includes(id));

        console.log('Is answer correct:', isAnswerCorrect);

        
        if (answerIds.length > 0) {
          for (const optionId of answerIds) {
            const isThisOptionCorrect = correctOptionIds.includes(optionId);
            console.log(`Saving answer: optionId=${optionId}, isCorrect=${isThisOptionCorrect}`);
            await prisma.answer.create({
              data: {
                participationId: participation.id,
                questionId,
                optionId,
                isCorrect: isThisOptionCorrect,
              },
            });
          }
        }
        
        

        console.log('Answers saved successfully');

        
        if (isAnswerCorrect) {
          await prisma.quizParticipation.update({
            where: { id: participation.id },
            data: {
              correctAnswers: { increment: 1 },
              score: { increment: 1 },
            },
          });
          console.log('Statistics updated: +1 correct answer');
        }

        console.log(`Answer submitted by user ${userId} in room ${roomCode}`);
      } catch (error) {
        console.error('Error submitting answer:', error);
        socket.emit('error', {
          code: 'INTERNAL_ERROR',
          message: 'Ошибка отправки ответа',
        });
      }
    });

    
    socket.on('next-question', async (payload: { roomCode: string; userId: string }) => {
      try {
        const { roomCode, userId } = payload;

        const room = activeRooms.get(roomCode);
        if (!room) {
          socket.emit('error', {
            code: 'ROOM_NOT_FOUND',
            message: 'Комната не найдена',
          });
          return;
        }

        
        const quiz = await prisma.quiz.findUnique({
          where: { id: room.quizId },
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
        });

        if (!quiz) {
          socket.emit('error', {
            code: 'NOT_FOUND',
            message: 'Квиз не найден',
          });
          return;
        }

        
        const participation = await prisma.quizParticipation.findFirst({
          where: {
            userId,
            roomId: room.id,
          },
          include: {
            answers: true,
          },
        });

        if (!participation) {
          socket.emit('error', {
            code: 'NOT_FOUND',
            message: 'Участие не найдено',
          });
          return;
        }

        const answeredQuestionsCount = new Set(participation.answers.map(a => a.questionId)).size;
        const nextQuestionIndex = answeredQuestionsCount;

        if (nextQuestionIndex >= quiz.questions.length) {
          
          await prisma.quizParticipation.update({
            where: { id: participation.id },
            data: {
              completedAt: new Date(),
            },
          });

          
          io.to(roomCode).emit('participant-finished', {
            userId,
          });

          
          const allParticipations = await prisma.quizParticipation.findMany({
            where: {
              roomId: room.id,
              isRemoved: false,
            },
          });

          const allFinished = allParticipations.every(p => p.completedAt !== null);

          if (allFinished) {
            
            await prisma.room.update({
              where: { id: room.id },
              data: {
                status: 'COMPLETED',
                endedAt: new Date(),
              },
            });

            room.status = 'completed';

            
            io.to(roomCode).emit('all-finished');
          }

          return;
        }

        
        const nextQuestion = quiz.questions[nextQuestionIndex];
        const questionForParticipant = {
          id: nextQuestion.id,
          text: nextQuestion.text,
          type: nextQuestion.type,
          imageUrl: nextQuestion.imageUrl,
          timeLimit: nextQuestion.timeLimit,
          options: nextQuestion.options.map((opt) => ({
            id: opt.id,
            text: opt.text,
            order: opt.order,
          })),
        };

        socket.emit('next-question', {
          question: questionForParticipant,
          questionNumber: nextQuestionIndex + 1,
          totalQuestions: quiz.questions.length,
        });

        console.log(`Next question sent to user ${userId} in room ${roomCode}`);
      } catch (error) {
        console.error('Error sending next question:', error);
        socket.emit('error', {
          code: 'INTERNAL_ERROR',
          message: 'Ошибка получения следующего вопроса',
        });
      }
    });

    
    socket.on('participant-finished', async (payload: { roomCode: string; userId: string }) => {
      try {
        const { roomCode, userId } = payload;

        const room = activeRooms.get(roomCode);
        if (!room) {
          return;
        }

        
        await prisma.quizParticipation.updateMany({
          where: {
            userId,
            roomId: room.id,
          },
          data: {
            completedAt: new Date(),
          },
        });

        
        io.to(roomCode).emit('participant-finished', {
          userId,
        });

        
        const allParticipations = await prisma.quizParticipation.findMany({
          where: {
            roomId: room.id,
            isRemoved: false,
          },
        });

        const allFinished = allParticipations.every(p => p.completedAt !== null);

        if (allFinished) {
          
          await prisma.room.update({
            where: { id: room.id },
            data: {
              status: 'COMPLETED',
              endedAt: new Date(),
            },
          });

          room.status = 'completed';

          
          io.to(roomCode).emit('all-finished');
        }
      } catch (error) {
        console.error('Error handling participant finished:', error);
      }
    });

    
    socket.on('remove-participant', async (payload: RemoveParticipantPayload) => {
      try {
        const { roomCode, participantId } = payload;

        const room = activeRooms.get(roomCode);
        if (!room) {
          socket.emit('error', {
            code: 'ROOM_NOT_FOUND',
            message: 'Комната не найдена',
          });
          return;
        }

        
        const host = Array.from(room.participants.values()).find(
          (p) => p.socketId === socket.id
        );

        if (!host || !host.isHost) {
          socket.emit('error', {
            code: 'FORBIDDEN',
            message: 'Только хост может удалять участников',
          });
          return;
        }

        
        if (room.status !== 'waiting') {
          socket.emit('error', {
            code: 'FORBIDDEN',
            message: 'Нельзя удалять участников во время квиза',
          });
          return;
        }

        const participant = room.participants.get(participantId);
        if (!participant) {
          socket.emit('error', {
            code: 'NOT_FOUND',
            message: 'Участник не найден',
          });
          return;
        }

        
        room.blacklist.add(participantId);

        
        room.participants.delete(participantId);

        
        const participantSocket = io.sockets.sockets.get(participant.socketId);
        if (participantSocket) {
          participantSocket.emit('participant-removed', {
            userId: participantId,
            reason: 'Вы были удалены хостом',
          });
          participantSocket.leave(roomCode);
        }

        
        await prisma.quizParticipation.updateMany({
          where: {
            userId: participantId,
            roomId: room.id,
          },
          data: {
            isRemoved: true,
          },
        });

        
        io.to(roomCode).emit('participant-left', {
          participantId,
          totalParticipants: room.participants.size,
        });

        console.log(`Participant ${participantId} removed from room ${roomCode}`);
      } catch (error) {
        console.error('Error removing participant:', error);
        socket.emit('error', {
          code: 'INTERNAL_ERROR',
          message: 'Ошибка удаления участника',
        });
      }
    });

    
    socket.on('disconnect', async () => {
      console.log('Client disconnected:', socket.id);

      
      for (const [roomCode, room] of activeRooms.entries()) {
        const participant = Array.from(room.participants.values()).find(
          (p) => p.socketId === socket.id
        );

        if (participant) {
          room.participants.delete(participant.userId);

          io.to(roomCode).emit('participant-left', {
            participantId: participant.userId,
            totalParticipants: room.participants.size,
          });

          
          if (room.status === 'in_progress') {
            try {
              
              const allParticipations = await prisma.quizParticipation.findMany({
                where: {
                  roomId: room.id,
                  isRemoved: false,
                  userId: { not: participant.userId }, 
                },
              });

              
              const allFinished = allParticipations.every(p => p.completedAt !== null);

              if (allFinished && allParticipations.length > 0) {
                
                await prisma.room.update({
                  where: { id: room.id },
                  data: {
                    status: 'COMPLETED',
                    endedAt: new Date(),
                  },
                });

                room.status = 'completed';

                
                io.to(roomCode).emit('all-finished');
                
                console.log(`Quiz ended in room ${roomCode} due to participant disconnect`);
              }
            } catch (error) {
              console.error('Error handling disconnect during quiz:', error);
            }
          }
        }
      }
    });
  });
}


export { activeRooms };
