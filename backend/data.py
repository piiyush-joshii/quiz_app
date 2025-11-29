import os
import json
import random
import logging
from datetime import datetime
from dotenv import load_dotenv
from groq import Groq
from models import Question

load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('llm_operations.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# Simple in-memory cache for questions
_question_cache = {}

client = Groq(
    api_key=os.environ.get("GROQ_API_KEY"),
)

def generate_questions_from_groq(prompt: str, count: int = 5) -> list[Question]:
    logger.info(f"[LLM QUESTION GENERATION] Starting - Count: {count}")
    logger.info(f"[LLM QUESTION GENERATION] Prompt preview: {prompt[:100]}...")
    
    try:
        start_time = datetime.now()
        completion = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {
                    "role": "system",
                    "content": "You are a quiz generator. Output ONLY valid JSON array of objects. No markdown formatting."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=1.2,  # Higher temperature for more variety
            max_completion_tokens=8192,
            top_p=0.95,  # Slight variation in top_p for diversity
            reasoning_effort="medium",
            stream=False,
            stop=None
        )
        
        elapsed_time = (datetime.now() - start_time).total_seconds()
        logger.info(f"[LLM QUESTION GENERATION] API call completed in {elapsed_time:.2f} seconds")
        
        content = completion.choices[0].message.content
        # Clean up if markdown code blocks are present
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0]
        elif "```" in content:
            content = content.split("```")[1].split("```")[0]
            
        data = json.loads(content)
        questions = []
        question_ids = []
        base_id = random.randint(10000, 99999)  # Larger range for more unique IDs
        for i, item in enumerate(data):
            # Ensure ID is unique with timestamp component
            item['id'] = base_id + i + random.randint(100, 999)
            question = Question(**item)
            questions.append(question)
            question_ids.append(question.id)
            
        logger.info(f"[LLM QUESTION GENERATION] Success - Generated {len(questions)} questions")
        logger.info(f"[LLM QUESTION GENERATION] Question IDs: {question_ids}")
        logger.info(f"[LLM QUESTION GENERATION] Question types: {[q.type for q in questions]}")
        
        return questions
    except Exception as e:
        logger.error(f"[LLM QUESTION GENERATION] Error: {str(e)}", exc_info=True)
        logger.warning(f"[LLM QUESTION GENERATION] Falling back to static questions")
        return []

def get_dialogue_questions(difficulty: str = None, force_new: bool = True):
    logger.info(f"[DIALOGUE QUESTIONS] Requested - Difficulty: {difficulty or 'mixed'}, Force New: {force_new}")
    
    # Clear old dialogue questions from cache if forcing new ones
    if force_new:
        dialogue_ids_to_remove = [qid for qid, q in _question_cache.items() if q.type == 'dialogue']
        for qid in dialogue_ids_to_remove:
            _question_cache.pop(qid, None)
        if dialogue_ids_to_remove:
            logger.info(f"[DIALOGUE QUESTIONS] Cleared {len(dialogue_ids_to_remove)} old dialogue questions from cache")
    
    difficulty_prompt = f"difficulty level: {difficulty}" if difficulty else "mixed difficulty"
    
    # Add variety to prompts with different themes and examples
    themes = [
        "action movies", "romantic movies", "comedy films", "drama movies", 
        "thriller films", "sci-fi movies", "classic films", "recent blockbusters",
        "cult classics", "award-winning films"
    ]
    selected_theme = random.choice(themes)
    
    # Different example dialogues to encourage variety
    examples = [
        {
            "text": "I'll be back",
            "options": ["Terminator", "Rocky", "Rambo"],
            "correct_answer": "Terminator"
        },
        {
            "text": "Mogambo khush hua",
            "options": ["Sholay", "Mr. India", "Don"],
            "correct_answer": "Mr. India"
        },
        {
            "text": "May the Force be with you",
            "options": ["Star Wars", "Star Trek", "Blade Runner"],
            "correct_answer": "Star Wars"
        },
        {
            "text": "Here's looking at you, kid",
            "options": ["Casablanca", "Gone with the Wind", "Citizen Kane"],
            "correct_answer": "Casablanca"
        }
    ]
    example = random.choice(examples)
    
    prompt = f"""
    Generate 5 UNIQUE and DIFFERENT {difficulty_prompt} Bollywood and Hollywood movie dialogue questions.
    IMPORTANT: Make each question completely different from common examples. Include variety from {selected_theme}.
    Mix different genres, eras, and languages. Avoid repeating famous dialogues that are overused.
    
    Format as a JSON array of objects with these fields:
    - text: The dialogue quote (must be unique and not commonly used in quizzes)
    - options: Array of 3 movie names or character names (make them plausible distractors)
    - correct_answer: The correct movie/character from options
    - youtube_link: A valid YouTube link to the scene (or use placeholder "https://www.youtube.com/watch?v=dQw4w9WgXcQ" if unknown)
    - type: "dialogue"
    - difficulty: "{difficulty}" if difficulty else "easy"
    
    Example format (DO NOT use this exact dialogue):
    [
        {{
            "text": "{example['text']}",
            "options": {example['options']},
            "correct_answer": "{example['correct_answer']}",
            "youtube_link": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "type": "dialogue",
            "difficulty": "{difficulty or 'easy'}"
        }}
    ]
    
    Generate 5 NEW and UNIQUE questions that are different from the example above.
    """
    
    questions = generate_questions_from_groq(prompt)
    if not questions:
        # Fallback to static data if API fails
        logger.warning(f"[DIALOGUE QUESTIONS] Using fallback questions - LLM generation failed")
        from models import Question
        fallback_questions = [
            Question(
                id=random.randint(10000, 99999),
                text="I'll be back (Fallback)",
                options=["Terminator", "Rocky", "Rambo"],
                correct_answer="Terminator",
                youtube_link="https://www.youtube.com/watch?v=SzT7c7X5l88",
                type="dialogue",
                difficulty="easy"
            )
        ]
        # Cache fallback questions
        for q in fallback_questions:
            _question_cache[q.id] = q
        logger.info(f"[DIALOGUE QUESTIONS] Cached {len(fallback_questions)} fallback questions")
        return fallback_questions
    
    # Cache generated questions (but with unique IDs each time)
    for q in questions:
        _question_cache[q.id] = q
    logger.info(f"[DIALOGUE QUESTIONS] Cached {len(questions)} questions from LLM")
    return questions

def get_character_questions(force_new: bool = True):
    logger.info(f"[CHARACTER QUESTIONS] Requested - Force New: {force_new}")
    
    # Clear old character questions from cache if forcing new ones
    if force_new:
        character_ids_to_remove = [qid for qid, q in _question_cache.items() if q.type == 'character']
        for qid in character_ids_to_remove:
            _question_cache.pop(qid, None)
        if character_ids_to_remove:
            logger.info(f"[CHARACTER QUESTIONS] Cleared {len(character_ids_to_remove)} old character questions from cache")
    
    # Add variety with different character categories
    categories = [
        "Marvel superheroes", "Harry Potter characters", "Bollywood villains", 
        "Hollywood action heroes", "Disney characters", "DC Comics characters",
        "Bollywood comedians", "Hollywood villains", "Anime characters",
        "Game of Thrones characters", "Bollywood romantic leads", "Hollywood detectives"
    ]
    selected_category = random.choice(categories)
    
    # Different example quotes
    example_quotes = [
        {
            "text": "Mogambo khush hua",
            "options": ["Gabbar", "Mogambo", "Shakaal"],
            "correct_answer": "Mogambo"
        },
        {
            "text": "I am Iron Man",
            "options": ["Tony Stark", "Steve Rogers", "Thor"],
            "correct_answer": "Tony Stark"
        },
        {
            "text": "Kitne aadmi the?",
            "options": ["Gabbar Singh", "Veeru", "Jai"],
            "correct_answer": "Gabbar Singh"
        },
        {
            "text": "With great power comes great responsibility",
            "options": ["Peter Parker", "Tony Stark", "Bruce Wayne"],
            "correct_answer": "Peter Parker"
        }
    ]
    example = random.choice(example_quotes)
    
    prompt = f"""
    Generate 5 UNIQUE and DIFFERENT Bollywood and Hollywood character questions.
    IMPORTANT: Focus on {selected_category}. Make each question completely different.
    Include variety from different movies, shows, and genres. Avoid repeating common examples.
    
    Format as a JSON array of objects with these fields:
    - text: "Who said this?" followed by a famous quote, OR just the quote itself
    - options: Array of 3-4 character names (make them plausible distractors from similar movies/shows)
    - correct_answer: The correct character name
    - image_url: A placeholder URL (use "https://placehold.co/600x400?text=Character+Image")
    - type: "character"
    
    Example format (DO NOT use this exact quote):
    [
        {{
            "text": "{example['text']}",
            "options": {example['options']},
            "correct_answer": "{example['correct_answer']}",
            "image_url": "https://placehold.co/600x400?text=Character+Image",
            "type": "character"
        }}
    ]
    
    Generate 5 NEW and UNIQUE questions that are different from the example above.
    Focus on {selected_category} and include diverse characters.
    """
    
    questions = generate_questions_from_groq(prompt)
    if not questions:
         logger.warning(f"[CHARACTER QUESTIONS] Using fallback questions - LLM generation failed")
         fallback_questions = [
            Question(
                id=random.randint(100000, 999999),
                text="Who said this? (Fallback)",
                correct_answer="Tony Stark",
                image_url="https://placehold.co/600x400?text=Tony+Stark",
                type="character",
                options=["Tony Stark", "Steve Rogers", "Thor"]
            )
        ]
         # Cache fallback questions
         for q in fallback_questions:
             _question_cache[q.id] = q
         logger.info(f"[CHARACTER QUESTIONS] Cached {len(fallback_questions)} fallback questions")
         return fallback_questions
    
    # Cache generated questions (but with unique IDs each time)
    for q in questions:
        _question_cache[q.id] = q
    logger.info(f"[CHARACTER QUESTIONS] Cached {len(questions)} questions from LLM")
    return questions

def find_question_by_id(question_id: int) -> Question | None:
    """Find a question by ID from cache only (to avoid regenerating with different IDs)."""
    # Only check cache - questions should be cached when first generated
    return _question_cache.get(question_id)

def evaluate_answer_with_llm(question: Question, user_answer: str) -> bool:
    """Use LLM to evaluate if the user's answer is correct (handles synonyms, variations, etc.)."""
    logger.info(f"[LLM ANSWER EVALUATION] Starting - Question ID: {question.id}")
    logger.info(f"[LLM ANSWER EVALUATION] Question: {question.text}")
    logger.info(f"[LLM ANSWER EVALUATION] Correct Answer: {question.correct_answer}")
    logger.info(f"[LLM ANSWER EVALUATION] User Answer: {user_answer}")
    
    try:
        start_time = datetime.now()
        prompt = f"""
        You are a quiz answer evaluator. Determine if the user's answer is correct.
        
        Question: {question.text}
        Correct Answer: {question.correct_answer}
        User's Answer: {user_answer}
        Options (if available): {', '.join(question.options) if question.options else 'N/A'}
        
        Consider the answer correct if:
        - It matches the correct answer exactly (case-insensitive)
        - It's a synonym or variation of the correct answer
        - It's a commonly accepted alternative name
        - It's a partial match that clearly refers to the same thing
        
        Respond with ONLY "true" or "false" (lowercase, no quotes, no explanation).
        """
        
        completion = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {
                    "role": "system",
                    "content": "You are a quiz answer evaluator. Respond with ONLY 'true' or 'false' (lowercase)."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.1,  # Low temperature for consistent evaluation
            max_completion_tokens=10,
        )
        
        elapsed_time = (datetime.now() - start_time).total_seconds()
        result = completion.choices[0].message.content.strip().lower()
        is_correct = result == "true"
        
        logger.info(f"[LLM ANSWER EVALUATION] API call completed in {elapsed_time:.2f} seconds")
        logger.info(f"[LLM ANSWER EVALUATION] LLM Response: {result}")
        logger.info(f"[LLM ANSWER EVALUATION] Result: {'CORRECT' if is_correct else 'INCORRECT'}")
        
        return is_correct
    except Exception as e:
        logger.error(f"[LLM ANSWER EVALUATION] Error: {str(e)}", exc_info=True)
        logger.warning(f"[LLM ANSWER EVALUATION] Falling back to simple string comparison")
        # Fallback to simple string comparison
        fallback_result = question.correct_answer.lower() == user_answer.lower()
        logger.info(f"[LLM ANSWER EVALUATION] Fallback Result: {'CORRECT' if fallback_result else 'INCORRECT'}")
        return fallback_result
