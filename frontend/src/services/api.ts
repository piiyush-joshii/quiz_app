import axios from 'axios';
import type { Question, AnswerSubmission, AnswerResult } from '../types';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const quizApi = {
  getDialogueQuestions: async (difficulty?: string): Promise<Question[]> => {
    const params = difficulty ? { difficulty } : {};
    const response = await api.get<Question[]>('/quiz/dialogues', { params });
    return response.data;
  },

  getCharacterQuestions: async (): Promise<Question[]> => {
    const response = await api.get<Question[]>('/quiz/characters');
    return response.data;
  },

  checkAnswer: async (submission: AnswerSubmission): Promise<AnswerResult> => {
    const response = await api.post<AnswerResult>('/quiz/check-answer', submission);
    return response.data;
  },
};

