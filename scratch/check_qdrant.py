import os
from qdrant_client import QdrantClient

def check_stats():
    url = "https://5dbe9a42-a3a7-4621-a250-cb84e47abf79.sa-east-1-0.aws.cloud.qdrant.io"
    api_key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2Nlc3MiOiJtIiwic3ViamVjdCI6ImFwaS1rZXk6ZWI4OTk4ZjMtMGE0YS00YzZlLTlkMjEtNzViZjcyNjJmYjM3In0.YdQGbmZpxjFeNuEXz3KJrICemxX9Ri1x1VmVCbSX5Qw"
    
    client = QdrantClient(url=url, api_key=api_key)
    try:
        col = client.get_collection("vwo_knowledge")
        print(f"Collection: {col.status}")
        print(f"Points count: {col.points_count}")
        print(f"Vectors count: {col.vectors_count}")
        print(f"Indexed vectors: {col.indexed_vectors_count}")
        
        # Also try direct count
        count_res = client.count("vwo_knowledge")
        print(f"Direct count: {count_res.count}")
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_stats()
