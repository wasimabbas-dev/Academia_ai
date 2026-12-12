# MongoDB Atlas setup

Academia AI uses MongoDB Atlas for application data and the PDF retrieval index. Configure the Atlas cluster and environment values before running the app outside local development.

## Application connection

Set `MONGO_URI` in `Student_buddy/backend/.env` to the Atlas connection string. Restrict the database user to the required database and restrict the Atlas network access list to the deployment environment. Do not commit `.env` files or share database credentials.

## Vector Search index

The backend uses Gemini `gemini-embedding-001` vectors and currently validates 3,072 dimensions. In Atlas, create a **Vector Search** index on database `academia_ai`, collection `materials`, with index name `vector_index` and this definition:

```json
{
  "fields": [
    { "type": "vector", "path": "chunks.embedding", "numDimensions": 3072, "similarity": "cosine" },
    { "type": "filter", "path": "user" },
    { "type": "filter", "path": "course" }
  ]
}
```

Wait for the index to become active before using vector retrieval. Ask AI has a keyword-search fallback if vector search is unavailable, but retrieval quality may be lower. Upload a new PDF after changing embedding model or vector dimensions; old vectors cannot be used with a different dimensionality.

## Local environment

Copy `Student_buddy/backend/.env.example` to `Student_buddy/backend/.env` and set a private JWT secret, Atlas URI, Gemini API key, and allowed frontend origin. Set `VITE_API_URL` in `Student_buddy/frontend/.env` to the backend API URL. Keep all secrets server-side; the frontend must never receive the Gemini key.
