import os
import httpx
from typing import List, Dict, Any

# ---------------------------------------------------------------------------
# Load API credentials
# ---------------------------------------------------------------------------
def get_groq_key():
    key = os.getenv("GROQ_API_KEY")
    if not key:
        logger.error("❌ CRITICAL: GROQ_API_KEY is missing from environment!")
    return key

# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions"

# ---------------------------------------------------------------------------
# Helper: call Groq
# ---------------------------------------------------------------------------
async def _call_groq(model: str, system_prompt: str, user_prompt: str) -> str:
    key = get_groq_key()
    if not key:
        return "⚠️ Error: GROQ_API_KEY is not configured. Please check your .env file."

    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": 0.2,
        "max_tokens": 1024,
    }
    
    headers = {
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json"
    }
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(GROQ_ENDPOINT, json=payload, headers=headers)
        if resp.status_code != 200:
            print(f"GROQ ERROR ({resp.status_code}): {resp.text}")
        resp.raise_for_status()
        data = resp.json()
        return data["choices"][0]["message"]["content"].strip()

# ---------------------------------------------------------------------------
# Public API – Chain of Thought Version
# ---------------------------------------------------------------------------
async def generate_answer(question: str, docs: List[Dict], mode: str = "general") -> Dict[str, str]:
    """Generate a final answer with internal reasoning (Chain of Thought)."""
    
    # 1. Build context block
    context_blocks = []
    for i, doc in enumerate(docs, start=1):
        src = doc.get("source", f"doc_{i}")
        txt = doc.get("text", "")
        context_blocks.append(f"[Source {i}: {src}]\n{txt}\n")
    context = "\n---\n".join(context_blocks)

    # 2. Define prompts based on mode
    if mode == "generate_manual":
        cot_system = "You are a QA Lead. Analyze the requirements/code and identify all necessary test scenarios."
        refine_system = "You are a Senior QA. Based on the analysis, provide a clear and structured set of manual test cases."
    elif mode == "generate_auto":
        cot_system = "You are an SDET. Identify the UI elements and logical flows that need automation."
        refine_system = "You are a Senior Automation Engineer. Generate a high-quality automation script with comments based on the provided analysis."
    else:
        cot_system = "You are a technical analyst. Identify facts in the documentation that answer the query."
        refine_system = "You are a technical assistant. Provide a clear, professional answer to the user's question based on the provided analysis."

    # 3. Stage 1: Chain of Thought / Extraction
    cot_user = f"Intent: {mode}\nQuestion: {question}\n\nContext:\n{context}\n\nAnalyze the context and extract key facts."
    thought = await _call_groq("llama-3.1-8b-instant", cot_system, cot_user)

    # 4. Stage 2: Polished Answer
    refine_user = f"Analysis/Thoughts:\n{thought}\n\nQuestion: {question}\nProvide the final, polished response."
    final_answer = await _call_groq("llama-3.3-70b-versatile", refine_system, refine_user)
    
    return {
        "thought": thought,
        "answer": final_answer
    }
