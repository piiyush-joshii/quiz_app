export interface Question {
  id: number;
  text: string;
  options?: string[];
  correct_answer: string;
  image_url?: string;
  youtube_link?: string;
  type: 'dialogue' | 'character';
  difficulty?: 'easy' | 'hard';
}

export interface AnswerSubmission {
  question_id: number;
  selected_answer: string;
}

export interface AnswerResult {
  is_correct: boolean;
  correct_answer: string;
  youtube_link?: string | null;
}
