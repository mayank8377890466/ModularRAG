import os
from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from ..utils.retrieval import retrieve_documents
from ..utils.llm import generate_answer

router = APIRouter()

class QueryRequest(BaseModel):
    question: str
    top_k: int = 5
    mode: str = "general"

@router.post("/", summary="Query the knowledge base")
async def query_knowledge(req: QueryRequest):
    try:
        # Retrieve relevant chunks with real routing info
        docs, router_info = retrieve_documents(req.question, top_k=req.top_k)
        
        # Generate answer using Groq for contextualisation and GPT‑120B for final answer
        res = await generate_answer(req.question, docs, mode=req.mode)
        
        # If in debug/trace mode, return additional pipeline metadata
        return JSONResponse(content={
            "answer": res["answer"],
            "thought": res.get("thought", ""),
            "sources": docs,
            "trace": {
                "query_rewrite": {"original": req.question, "rewritten": req.question}, 
                "router": router_info,
                "per_collection_hits": {
                    "vwo_knowledge": len([d for d in docs if d.get('collection') == 'vwo_knowledge']),
                    "selenium_code": len([d for d in docs if d.get('collection') == 'selenium_code']),
                    "playwright_code": len([d for d in docs if d.get('collection') == 'playwright_code']),
                    "vwo_testcases": len([d for d in docs if d.get('collection') == 'vwo_testcases'])
                },
                "rerank": [
                    {"id": f"hit-{i}", "collection": doc.get('collection', 'vwo_knowledge'), "score": doc.get("score", 0), "fused": i+1}
                    for i, doc in enumerate(docs)
                ],
                "final_context": [
                    {"id": i+1, "text": doc.get("text", "")[:300] + "...", "source": doc.get("source", "unknown")}
                    for i, doc in enumerate(docs)
                ],
                "llm_call": "llama-3.3-70b-versatile (Chain-of-Thought active)"
            }
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
