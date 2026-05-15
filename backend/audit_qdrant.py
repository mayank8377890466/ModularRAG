import os
from dotenv import load_dotenv
from qdrant_client import QdrantClient

load_dotenv()

def audit():
    url = os.getenv("QUADRANT_URL")
    key = os.getenv("QUADRANT_API_KEY")
    
    print(f"Connecting to: {url}")
    client = QdrantClient(url=url, api_key=key, timeout=60)
    
    try:
        collections = client.get_collections().collections
        print(f"Found {len(collections)} collections:")
        for c in collections:
            info = client.get_collection(c.name)
            print(f"- {c.name}: {info.points_count} points")
            
            # Check a sample point for metadata
            if info.points_count > 0:
                res = client.scroll(collection_name=c.name, limit=1)[0]
                if res:
                    print(f"  Sample metadata: {list(res[0].payload.keys())}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    audit()
