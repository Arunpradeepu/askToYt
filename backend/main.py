from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key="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",
)

conversation_history = []

class ChatRequest(BaseModel):
    message: str

@app.post("/chat")
def chat(request: ChatRequest):
    conversation_history.append({"role": "user", "content": request.message})
    
    full_response = ""
    
    stream = client.chat.completions.create(
        extra_headers={
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "Simple Chat",
        },
        model="allenai/molmo-2-8b:free",
        messages=conversation_history,
        stream=True
    )
    
    for chunk in stream:
        if chunk.choices[0].delta.content:
            full_response += chunk.choices[0].delta.content
    
    conversation_history.append({"role": "assistant", "content": full_response})
    
    return {"content": full_response}

@app.get("/history")
def get_history():
    return {"history": conversation_history}

@app.post("/clear")
def clear_history():
    conversation_history.clear()
    return {"message": "History cleared"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)