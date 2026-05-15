import os
from typing import List, Dict, Any
from qdrant_client import QdrantClient
from sentence_transformers import SentenceTransformer

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
QUADRANT_API_KEY = os.getenv("QUADRANT_API_KEY")
QUADRANT_URL = os.getenv("QUADRANT_URL", "http://localhost:6333")
COLLECTION_NAME = os.getenv("QUADRANT_COLLECTION", "vwo_knowledge")

# Lazy-initialized client placeholders
_quadrant_client = None
_embedder = None

def _get_client():
    global _quadrant_client
    if _quadrant_client is None:
        if not QUADRANT_API_KEY and "localhost" not in QUADRANT_URL:
            # Fallback to local memory if no keys provided
            _quadrant_client = QdrantClient(":memory:")
        else:
            _quadrant_client = QdrantClient(
                url=QUADRANT_URL,
                api_key=QUADRANT_API_KEY,
                timeout=60
            )
    return _quadrant_client

def _get_embedder():
    global _embedder
    if _embedder is None:
        _embedder = SentenceTransformer("BAAI/bge-m3")
    return _embedder

def retrieve_documents(query: str, top_k: int = 5) -> tuple[List[Dict], Dict]:
    """Simple search against the vwo_knowledge collection."""
    client = _get_client()
    embedder = _get_embedder()
    
    query_vector = embedder.encode(query).tolist()
    collection_name = "vwo_knowledge"
    
    final_docs = []
    try:
        search_result = client.search(
            collection_name=collection_name,
            query_vector=query_vector,
            limit=top_k,
            with_payload=True
        )
        for hit in search_result:
            final_docs.append({
                "text": hit.payload.get("text", ""),
                "source": hit.payload.get("source_id", "unknown"),
                "score": hit.score,
                "collection": collection_name
            })
    except Exception as e:
        print(f"Search error: {e}")
    
    router_info = {
        "decision": collection_name,
        "reason": "Stable search across primary knowledge base."
    }
    
    return final_docs, router_info
