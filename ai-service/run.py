import random
import json
from typing import Annotated

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

import visualize
import analyzer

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
async def analyze_room(
    file: Annotated[UploadFile, File(description="Room image file")],
    cameraHeight: Annotated[float, Form(description="Height of camera from floor in feet")] = 5.5
):
    """
    Real AI endpoint using SegFormer semantic segmentation.
    """
    try:
        image_bytes = await file.read()
        result = analyzer.analyze_room_dimensions(image_bytes, cameraHeight)
        
        return RoomAnalysisResult(
            room_length_ft=result["room_length_ft"],
            room_width_ft=result["room_width_ft"],
            message=result["message"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/visualize/")
async def create_visualization(
    file: Annotated[UploadFile, File()],
    tile_url: Annotated[str, Form()],
    points: Annotated[str, Form()]  # JSON string of list of dicts
):
    try:
        pts = json.loads(points)
        if len(pts) != 4:
            raise ValueError("Exactly 4 points are required.")
        
        image_bytes = await file.read()
        
        # Process the image
        result_io = visualize.process_visualization(image_bytes, tile_url, pts)
        
        return StreamingResponse(result_io, media_type="image/jpeg")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


if __name__ == "__main__":
    uvicorn.run("run:app", host="0.0.0.0", port=8000, reload=True)
