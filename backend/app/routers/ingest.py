import os
import tempfile
import zipfile
import logging
import shutil
from pathlib import Path
from typing import List

import pandas as pd
from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
from pypdf import PdfReader
from sentence_transformers import SentenceTransformer
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ingest-router")

router = APIRouter()

# Global model cache
_MODEL = None

def get_model():
    global _MODEL
    if _MODEL is None:
        logger.info("Loading embedding model (BGE-M3)...")
        _MODEL = SentenceTransformer("BAAI/bge-m3")
    return _MODEL

def get_qdrant_client():
    url = os.getenv("QUADRANT_URL")
    api_key = os.getenv("QUADRANT_API_KEY")
    return QdrantClient(url=url, api_key=api_key)

def chunk_text(text: str, chunk_size: int = 500, overlap: int = 100) -> List[str]:
    chunks = []
    for i in range(0, len(text), chunk_size - overlap):
        chunks.append(text[i:i + chunk_size])
    return chunks

@router.post("/")
async def ingest_documents(files: List[UploadFile] = File(...)):
    logger.info(f"Received {len(files)} files for ingestion.")
    client = get_qdrant_client()
    model = get_model()
    
    total_points = 0
    
    for upload in files:
        filename = upload.filename
        ext = Path(filename).suffix.lower()
        
        with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
            shutil.copyfileobj(upload.file, tmp)
            tmp_path = tmp.name
            
        try:
            text_content = ""
            if ext == ".pdf":
                reader = PdfReader(tmp_path)
                text_content = "\n".join([page.extract_text() for page in reader.pages])
            elif ext in [".xlsx", ".xls"]:
                df = pd.read_excel(tmp_path)
                text_content = df.to_string()
            elif ext == ".csv":
                df = pd.read_csv(tmp_path)
                text_content = df.to_string()
            else:
                with open(tmp_path, "r", encoding="utf-8", errors="ignore") as f:
                    text_content = f.read()
            
            chunks = chunk_text(text_content)
            if not chunks: continue
            
            embeddings = model.encode(chunks)
            
            # Ensure collection exists
            collection_name = "vwo_knowledge"
            try:
                client.get_collection(collection_name)
            except:
                client.create_collection(
                    collection_name=collection_name,
                    vectors_config=VectorParams(size=1024, distance=Distance.COSINE)
                )
            
            import uuid
            points = [
                PointStruct(
                    id=str(uuid.uuid4()),
                    vector=embedding.tolist(),
                    payload={"source_id": filename, "text": chunk}
                )
                for chunk, embedding in zip(chunks, embeddings)
            ]
            
            client.upsert(collection_name=collection_name, points=points)
            total_points += len(points)
            logger.info(f"Successfully ingested {filename} ({len(points)} chunks)")
            
        finally:
            os.unlink(tmp_path)
            
    return JSONResponse(content={"status": "success", "total_chunks": total_points})
