#  Full-Stack ChatGPT RAG with Valkey & Qdrant

A production-grade, asynchronous Retrieval-Augmented Generation (RAG) conversational AI application. Built with **FastAPI**, **Valkey Queue (Docker)**, **Qdrant Vector Database (Docker)**, **OpenAI Embeddings & Chat Completion (Streaming)**, and a **ChatGPT-style React UI (React 19, Vite, Platform-Native CSS)**.

---

##  Key Features

- **Asynchronous Background Ingestion**: PDF uploads are non-blocking; document parsing, chunking, and embedding are enqueued and processed via **Valkey** queue workers.
- **Valkey Message Broker**: Uses official Docker image `valkey/valkey:latest` (high-performance Redis fork) for background tasks and live status tracking.
- **Qdrant Vector Database**: High-speed vector similarity search using `qdrant/qdrant:latest` with cosine similarity on OpenAI `text-embedding-3-small` (1536 dimensions).
- **ChatGPT Real-Time Streaming UI**: Built with HTML5, CSS3, Bootstrap 5, and jQuery, supporting Server-Sent Events (SSE) for word-by-word streaming responses.
- **Grounded Citations**: Responses automatically reference and display matching PDF document names, page numbers, and cosine similarity scores.

---

## 🏛️ System Architecture

```text
       ┌────────────────────────────────────────────────────────┐
       │     Frontend: HTML5 + Bootstrap 5 + JS/jQuery          │
       └───────────┬────────────────────────────────┬───────────┘
                   │ (1) PDF Upload                 │ (4) Chat Prompt (SSE Stream)
                   ▼                                ▼
       ┌───────────────────────┐        ┌───────────────────────┐
       │  FastAPI: /docs/upload│        │   FastAPI: /chat/stream│
       └───────────┬───────────┘        └───────────┬───────────┘
                   │ Enqueue Job                    │ Top-k Chunks
                   ▼                                ▼
       ┌───────────────────────┐        ┌───────────────────────┐
       │     Valkey Queue      │        │   Qdrant Vector DB    │
       │    (Docker Container) │        │   (Docker Container)  │
       └───────────┬───────────┘        └───────────▲───────────┘
                   │ Consume Task                   │ Upsert Vectors
                   ▼                                │
       ┌───────────────────────┐                    │
       │ Valkey Queue Worker   ├────────────────────┘
       │ (PDF Parse & Embed)   │
       └───────────────────────┘
```

---

##  Project Structure

```text
rag-chatbot/
├── docker-compose.yml             # Valkey and Qdrant container configurations
├── .env.example                   # Environment variables template
├── .gitignore                     # Git ignore rules for virtualenvs, keys, & data
├── README.md                      # Complete setup and architecture documentation
│
├── backend/
│   ├── requirements.txt           # Python backend dependencies
│   ├── server.py                  # Server runner script
│   ├── uploads/                   # Staged PDF storage directory
│   │
│   └── app/
│       ├── main.py                # FastAPI app setup, CORS, lifespan & static mount
│       ├── core/
│       │   ├── config.py          # App settings & environment validation
│       │   ├── valkey_conn.py     # Valkey connection pool & queue manager
│       │   └── qdrant_conn.py     # Qdrant client & collection initializer
│       ├── services/
│       │   ├── pdf_parser.py      # PDF text extractor & overlapping chunker
│       │   ├── openai_service.py  # Embeddings batching & token streaming
│       │   └── qdrant_service.py  # Vector upsert, cosine search & point deletion
│       ├── workers/
│       │   ├── tasks.py           # Multi-step ingestion task (Parse -> Embed -> Index)
│       │   └── worker.py          # Valkey background queue consumer
│       ├── schemas/
│       │   ├── chat_schema.py     # Pydantic models for chat & citations
│       │   └── document_schema.py # Pydantic models for docs & task progress
│       └── api/
│           ├── routes_docs.py     # Upload, task polling, and document endpoints
│           └── routes_chat.py     # RAG streaming & synchronous chat endpoints
│
└── frontend/
    ├── package.json               # Frontend dependencies & Vite scripts
    ├── vite.config.js             # Vite configuration with API proxy
    ├── index.html                 # React root HTML entry point
    ├── public/
    │   └── assets/icons/          # Static SVG icons (bot, user, paperclip, send)
    └── src/
        ├── main.jsx               # React 19 application mount
        ├── App.jsx                # Top-level state & queue polling orchestrator
        ├── index.css              # Obsidian & Emerald dark theme styles
        ├── components/
        │   ├── Sidebar.jsx        # PDF drag-and-drop, Valkey progress & doc management
        │   ├── ChatNavbar.jsx     # Header navigation bar & model pills
        │   ├── ChatArea.jsx       # Message feed, prompt suggestions & input capsule
        │   ├── MessageItem.jsx    # User/assistant bubbles, streaming cursor & markdown
        │   └── CitationsBox.jsx   # Collapsible grounded source accordion
        ├── services/
        │   └── api.js             # Platform-native API client & SSE stream reader
        └── utils/
            └── markdown.js        # Markdown parser using marked
```

---

##  Quickstart Guide (One-Command Docker Startup)

### 1. Configure Environment Variables

Copy `.env.example` to `.env` and set your OpenAI API key:

```bash
cp .env.example .env
```

Ensure `.env` contains your key:
```ini
OPENAI_API_KEY=sk-proj-yourActualOpenAIKeyHere
```

---

### 2. Launch the Entire System with Docker

Run a single command from the project root:

```bash
docker compose up -d --build
```

Docker Compose will automatically start:
-  **React Frontend**: [http://localhost:3000](http://localhost:3000)
- ⚡ **FastAPI Backend**: [http://localhost:8000](http://localhost:8000) (Swagger Docs: [http://localhost:8000/docs](http://localhost:8000/docs))
- ⚙️ **Valkey Queue Worker**: Consuming background PDF indexing jobs
- 📬 **Valkey Message Broker**: `localhost:6379`
- 🎯 **Qdrant Vector Database**: `localhost:6333`

Verify all containers are running:
```bash
docker ps
```

---

## 🛠️ Alternative: Manual Local Development (Without Docker Compose for Backend/Frontend)

If you prefer running Python and Vite directly on your host machine while running Valkey and Qdrant in Docker:

---

### 5. Start the Background Ingestion Worker

In your first terminal (with the virtual environment activated), start the Valkey background worker:

```bash
# From the project root
python backend/app/workers/worker.py
```

*Output:*
```text
[ValkeyWorker] 🚀 Valkey RAG Background Queue Worker Started
[ValkeyWorker] Connected to Valkey at: localhost:6379
[ValkeyWorker] Listening on Queue: 'rag_indexing_queue'
```

---

### 6. Setup and Build Frontend (React + Vite)

In a second terminal, install frontend dependencies and build for production:

```bash
cd frontend
npm install
npm run build
```

*(Optional for frontend development with Hot Module Replacement)*:
```bash
npm run dev
# Vite dev server will run on http://localhost:3000 with API proxy to http://localhost:8000
```

---

### 7. Start the FastAPI Web Server

In a third terminal (with the virtual environment activated), start the FastAPI server:

```bash
# From the project root
python backend/server.py
```

The server will initialize the Qdrant collection `rag_documents`, serve the production React app, and start on:
- **Application UI**: [http://localhost:8000](http://localhost:8000)
- **Interactive Swagger Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

##  Usage Flow

1. **Upload Documents**: In the left sidebar, drag & drop any PDF document.
2. **Background Processing**: FastAPI sends the file to the Valkey queue. The background worker parses text, creates embeddings with OpenAI, and stores vectors into Qdrant. The progress bar reflects live status (`PARSING` -> `EMBEDDING` -> `INDEXING` -> `COMPLETED`).
3. **Chat**: Ask any question in the input box. The system retrieves relevant chunks from Qdrant, synthesizes the answer with `gpt-4o-mini`, and streams tokens with source citations!

---

##  API Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/docs/upload` | Upload a PDF document and enqueue indexing in Valkey. |
| `GET` | `/api/docs/status/{task_id}` | Poll asynchronous indexing progress from Valkey. |
| `GET` | `/api/docs` | List all unique documents stored in Qdrant. |
| `DELETE` | `/api/docs/{document_id}` | Delete document vectors and payloads from Qdrant. |
| `POST` | `/api/chat/stream` | Stream RAG completions via Server-Sent Events (SSE). |
| `POST` | `/api/chat` | Synchronous RAG completion fallback. |
| `GET` | `/api/health` | Health status of Valkey, Qdrant, and OpenAI connections. |

---

