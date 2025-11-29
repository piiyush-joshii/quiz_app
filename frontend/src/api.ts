import axios from 'axios';
import type { Question } from './types';

const API_URL = 'http://localhost:8000/api';

export const getDialogueQuestions = async (difficulty?: string): Promise<Question[]> => {
    const response = await axios.get(`${API_URL}/quiz/dialogues`, {
        params: { difficulty }
    });
    return response.data;
};

export const getCharacterQuestions = async (): Promise<Question[]> => {
    const response = await axios.get(`${API_URL}/quiz/characters`);
    return response.data;
};
