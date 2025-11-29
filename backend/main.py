import logging
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import List
from models import Question, AnswerSubmission
from data import get_dialogue_questions, get_character_questions, find_question_by_id, evaluate_answer_with_llm

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('api_operations.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

app = FastAPI(title="Quiz App API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Quiz App API"}

@app.get("/api/quiz/dialogues")
def get_dialogues(difficulty: str = None):
    logger.info(f"[API] GET /api/quiz/dialogues - Difficulty: {difficulty}")
    questions = get_dialogue_questions(difficulty)
    logger.info(f"[API] Returning {len(questions)} dialogue questions")
    return questions

@app.get("/api/quiz/characters")
def get_characters():
    logger.info(f"[API] GET /api/quiz/characters")
    questions = get_character_questions()
    logger.info(f"[API] Returning {len(questions)} character questions")
    return questions

@app.post("/api/quiz/check-answer")
def check_answer(submission: AnswerSubmission, use_llm: bool = Query(False, description="Use LLM for flexible answer evaluation")):
    """Check if the submitted answer is correct.
    
    Args:
        submission: The answer submission (request body)
        use_llm: Query parameter - If True, use LLM for flexible evaluation. If False, use simple string matching.
    """
    logger.info(f"[API] POST /api/quiz/check-answer - Question ID: {submission.question_id}, Use LLM: {use_llm}")
    logger.info(f"[API] Selected Answer: {submission.selected_answer}")
    
    question = find_question_by_id(submission.question_id)
    
    if not question:
        logger.warning(f"[API] Question not found - ID: {submission.question_id}")
        raise HTTPException(status_code=404, detail="Question not found")
    
    # Use LLM for flexible evaluation or simple string matching
    # Note: For now, defaulting to False (simple matching) for speed
    # Set use_llm=True in query params to enable LLM evaluation
    if use_llm:
        logger.info(f"[API] Using LLM evaluation for question {submission.question_id}")
        is_correct = evaluate_answer_with_llm(question, submission.selected_answer)
    else:
        # Simple string comparison (faster, but less flexible)
        logger.info(f"[API] Using simple string matching for question {submission.question_id}")
        is_correct = question.correct_answer.lower() == submission.selected_answer.lower()
        logger.info(f"[API] Simple match result: {'CORRECT' if is_correct else 'INCORRECT'}")
    
    logger.info(f"[API] Final result for question {submission.question_id}: {'CORRECT' if is_correct else 'INCORRECT'}")
    
    return {
        "is_correct": is_correct,
        "correct_answer": question.correct_answer,
        "youtube_link": question.youtube_link if is_correct and question.youtube_link else None
    }

if __name__ == "__main__":
    import uvicorn
    print("Starting Quiz App API server on http://0.0.0.0:8000")
    uvicorn.run(app, host="0.0.0.0", port=8000)
