import random
from typing import Annotated

from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

app = FastAPI(title="AI Service API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with frontend URL (e.g., http://localhost:5173)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class RoomAnalysisResult(BaseModel):
    room_length_ft: float
    room_width_ft: float
    message: str


@app.get("/")
def read_root():
    return {"message": "AI Service is running"}


@app.post("/analyze-room/", response_model=RoomAnalysisResult)
async def analyze_room(file: Annotated[UploadFile, File(description="Room image file")]):
    """
    Mock endpoint to simulate AI analyzing a room image.
    In a real scenario, this would pass the image to an ML model
    (e.g., OpenCV, PyTorch) to detect floor corners and estimate dimensions.
    """
    # Read file bytes if needed: content = await file.read()
    
    # Simulate processing time or dynamic results based on file name length
    mock_length = round(random.uniform(10.0, 20.0), 2)
    mock_width = round(random.uniform(8.0, 15.0), 2)
    
    return RoomAnalysisResult(
        room_length_ft=mock_length,
        room_width_ft=mock_width,
        message=f"Analyzed {file.filename} successfully."
    )


if __name__ == "__main__":
    uvicorn.run("run:app", host="0.0.0.0", port=8000, reload=True)
