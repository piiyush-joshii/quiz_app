from pydantic import BaseModel
from typing import List, Optional

class Question(BaseModel):
    id: int
    text: str
    options: Optional[List[str]] = None  # For dialogue quiz
    correct_answer: str
    image_url: Optional[str] = None      # For character quiz
    youtube_link: Optional[str] = None   # For dialogue quiz bonus
    type: str  # 'dialogue' or 'character'
    difficulty: Optional[str] = None # 'easy' or 'hard'

class AnswerSubmission(BaseModel):
    question_id: int
    selected_answer: str
