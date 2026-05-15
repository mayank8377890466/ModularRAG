import os
from fastapi import APIRouter, HTTPException
from qdrant_client import QdrantClient

router = APIRouter()

def get_qdrant_client():
    url = os.getenv("QUADRANT_URL")
    api_key = os.getenv("QUADRANT_API_KEY")
    return QdrantClient(url=url, api_key=api_key)

@router.get("/stats")
async def get_stats():
    client = get_qdrant_client()
    try:
        collection_name = "vwo_knowledge"
        collection_info = client.get_collection(collection_name)
        
        # Use points_count as a more reliable metric
        point_count = collection_info.points_count or 0
        
        # Get unique document count via scroll
        unique_docs = 0
        try:
            res = client.scroll(
                collection_name=collection_name,
                limit=100,
                with_payload=True,
                with_vectors=False
            )
            points = res[0]
            unique_docs = len({p.payload["source_id"] for p in points if p.payload and "source_id" in p.payload})
        except:
            pass

        return {
            "total_docs": unique_docs,
            "total_vectors": point_count,
            "storage_kb": point_count * 4 # Simple estimate
        }
    except Exception as e:
        return {"total_docs": 0, "total_vectors": 0, "storage_kb": 0}

@router.get("/files")
async def list_files():
    client = get_qdrant_client()
    try:
        # Simple scroll to get filenames
        res = client.scroll(
            collection_name="vwo_knowledge",
            limit=100,
            with_payload=True,
            with_vectors=False
        )
        points = res[0]
        filenames = sorted(list({p.payload["source_id"] for p in points if p.payload and "source_id" in p.payload}))
        return {"files": filenames}
    except Exception as e:
        return {"files": []}

@router.delete("/files")
async def delete_file(filename: str):
    client = get_qdrant_client()
    try:
        from qdrant_client.models import Filter, FieldCondition, MatchValue
        client.delete(
            collection_name="vwo_knowledge",
            points_selector=Filter(
                must=[FieldCondition(key="source_id", match=MatchValue(value=filename))]
            )
        )
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
