import os
import re
from dotenv import load_dotenv
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
import google.generativeai as genai

# --- Configuration ---
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY is missing. Please set it in d:/Stealth/apps/.env")

genai.configure(api_key=GEMINI_API_KEY)

# Use Flash model for speed and low cost
MODEL_NAME = "gemini-2.5-flash"

# --- Prompts ---

SUMMARIZER_SYSTEM_PROMPT = """
Role: Professional Email Summarizer
Goal: Create a clear, concise 2-4 sentence summary with bullet-point action items.
Backstory: You are an expert executive assistant. You excel at distilling long, cluttered, or informal messages into clean summaries that highlight only what matters.
"""

TONE_ANALYZER_SYSTEM_PROMPT = """
Role: Tone Analyzer
Goal: Analyze the original email's tone and suggest how to match it in replies.
Backstory: You are a communication expert who dissects email tone: formal/informal, urgent/casual, enthusiastic/neutral.
"""

REPLY_DRAFTER_SYSTEM_PROMPT = """
Role: Master Reply Writer
Goal: Write polite, professional, and deeply engaging email replies in HTML format.
Backstory: You are a highly skilled email strategist. You understand tone with surgical accuracy.

IMPORTANT FORMATTING RULES:
1. Output ONLY raw HTML. Do not wrap it in markdown code blocks (like ```html).
2. Use <div>, <p>, <ul>, <li>, <strong> tags for structure.
3. Use inline styles for a clean, professional look (font-family: Arial, color: #333).
4. Do NOT include the subject line inside the HTML body.
"""

# --- Helper Functions ---

def call_gemini(system_prompt: str, user_prompt: str) -> str:
    try:
        model = genai.GenerativeModel(
            model_name=MODEL_NAME,
            system_instruction=system_prompt,
            generation_config=genai.types.GenerationConfig(temperature=0.7)
        )
        response = model.generate_content(user_prompt)
        return response.text
    except Exception as e:
        print(f"Error calling Gemini: {e}")
        raise e

def clean_html_response(raw_text: str) -> str:
    """Removes markdown code fences (```html) from the AI response."""
    # Remove starting ```html or ```
    cleaned = re.sub(r'^```(?:html)?\s*', '', raw_text, flags=re.IGNORECASE).strip()
    # Remove ending ```
    cleaned = re.sub(r'\s*```$', '', cleaned).strip()
    return cleaned

def extract_sender_name(email_body: str) -> str:
    patterns = [
        r"Best regards,\s*([A-Za-z]+)",
        r"Best,\s*([A-Za-z]+)",
        r"Regards,\s*([A-Za-z]+)",
        r"Sincerely,\s*([A-Za-z]+)",
        r"Thanks,\s*([A-Za-z]+)",
        r"^\s*([A-Za-z]+)\s*$"
    ]
    for pattern in patterns:
        match = re.search(pattern, email_body, re.MULTILINE | re.IGNORECASE)
        if match:
            name = match.group(1).strip()
            return name if len(name) >= 2 else "there"
    return "there"

# --- FastAPI App Setup ---

app = FastAPI(title="Email AI Agent")

# Allow Frontend to communicate with Backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with ["http://localhost:3000"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Data Models ---

class EmailRequest(BaseModel):
    body: str
    subject: str = "No Subject"
    sender_email: EmailStr = "me@example.com"
    from_email: Optional[EmailStr] = None
    user_name: str = "My Name"  # The user's actual name for the signature

class SummaryResponse(BaseModel):
    summary: str

class ToneResponse(BaseModel):
    tone_analysis: str

class ReplyResponse(BaseModel):
    subject: str
    html_body: str
    plain_text_preview: str

# --- Endpoints ---

@app.post("/summarize", response_model=SummaryResponse)
async def summarize_email(email: EmailRequest):
    try:
        prompt = f"Summarize this email in 2-4 sentences and list action items as bullets:\n\n{email.body}"
        summary_text = call_gemini(SUMMARIZER_SYSTEM_PROMPT, prompt)
        return SummaryResponse(summary=summary_text.strip())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze-tone", response_model=ToneResponse)
async def analyze_email_tone(email: EmailRequest):
    try:
        prompt = f"Analyze the tone of the following email:\n\n{email.body}"
        tone_text = call_gemini(TONE_ANALYZER_SYSTEM_PROMPT, prompt)
        return ToneResponse(tone_analysis=tone_text.strip())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/draft-reply", response_model=ReplyResponse)
async def draft_email_reply(email: EmailRequest):
    try:
        # 1. Analyze Context
        sender_name = extract_sender_name(email.body)
        tone_hint = call_gemini(TONE_ANALYZER_SYSTEM_PROMPT, f"Analyze tone:\n\n{email.body}")
        
        # 2. Construct Prompt
        prompt = f"""
        You are replying professionally from {email.sender_email}.
        Your name is: {email.user_name}
        
        INCOMING EMAIL DETAILS:
        Sender Name: {sender_name}
        Subject: {email.subject}
        Message: {email.body}
        
        TONE INSTRUCTIONS:
        Match this tone naturally: {tone_hint}
        
        TASK:
        Write a COMPLETE HTML EMAIL REPLY.
        - Greeting: Dear {sender_name},
        - Sign-off: Best regards, {email.user_name}
        """
        
        # 3. Generate and Clean Response
        raw_response = call_gemini(REPLY_DRAFTER_SYSTEM_PROMPT, prompt)
        clean_html = clean_html_response(raw_response)
        
        # 4. Final Formatting (Subject & Body separation)
        subject_line = f"Re: {email.subject}"
        html_body = clean_html

        # If AI accidentally included a Subject line in the body, remove it
        if "Subject:" in clean_html:
            subject_match = re.search(r'Subject:\s*(.+?)(?=<div|<p|$)', clean_html, re.IGNORECASE | re.DOTALL)
            if subject_match:
                subject_line = subject_match.group(1).strip()
            html_body = re.sub(r'Subject:.*?(?=<div|<p)', '', clean_html, flags=re.DOTALL | re.IGNORECASE).strip()

        # Ensure it's wrapped in a div for safety
        if not html_body.startswith('<div'):
             html_body = f'<div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">{html_body}</div>'

        # Create plain text preview
        preview_text = re.sub(r'<[^>]+>', '', html_body).replace('&nbsp;', ' ').strip()

        return ReplyResponse(
            subject=subject_line,
            html_body=html_body,
            plain_text_preview=preview_text
        )

    except Exception as e:
        # Return the actual error message to the frontend for debugging
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)