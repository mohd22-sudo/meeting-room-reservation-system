from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.schemas.chat import ChatRequest, ChatResponse
from app.graph.workflow import build_graph

app = FastAPI(title="AI Agent Service")
graph = build_graph()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "AI Agent is running"}


@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    if not request.token:
        raise HTTPException(status_code=401, detail="Missing user token")

    initial_state = {
        "message": request.message,
        "token": request.token,
        "intent": None,
        "result": None,
        "reply": None,
    }

    final_state = await graph.ainvoke(initial_state)
    return ChatResponse(reply=final_state["reply"])