export interface RoomData {
  id: string;
  code: string;
  quizId: string;
  hostId: string;
  participants: Map<string, ParticipantData>;
  currentQuestionIndex: number;
  status: 'waiting' | 'in_progress' | 'completed';
  blacklist: Set<string>; 
}

export interface ParticipantData {
  userId: string;
  userName: string;
  socketId: string;
  isHost: boolean;
}

export interface JoinRoomPayload {
  roomCode: string;
  userId: string;
  userName: string;
}

export interface ShowQuestionPayload {
  roomCode: string;
  questionIndex: number;
}

export interface SubmitAnswerPayload {
  roomCode: string;
  questionId: string;
  answerIds: string[];
  userId: string;
}

export interface RemoveParticipantPayload {
  roomCode: string;
  participantId: string;
}

export interface EndQuizPayload {
  roomCode: string;
}
