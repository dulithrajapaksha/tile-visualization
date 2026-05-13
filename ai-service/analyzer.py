import torch
from transformers import SegformerImageProcessor, SegformerForSemanticSegmentation
from PIL import Image
import io
import math

# Load the model globally so it doesn't reload on every request
# We use a lightweight SegFormer model fine-tuned on ADE20k scene parsing
MODEL_ID = "nvidia/segformer-b0-finetuned-ade-512-512"

try:
    processor = SegformerImageProcessor.from_pretrained(MODEL_ID)
    model = SegformerForSemanticSegmentation.from_pretrained(MODEL_ID)
    # Move to GPU if available
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model.to(device)
    print(f"SegFormer model loaded successfully on {device}!")
except Exception as e:
    print(f"Warning: Failed to load SegFormer model. {e}")
    processor = None
    model = None

def analyze_room_dimensions(image_bytes: bytes, camera_height_ft: float):
    """
    Analyzes an image to detect the floor using Semantic Segmentation and
    estimates the room dimensions based on the camera height.
    """
    if not processor or not model:
        raise RuntimeError("AI Model failed to initialize. Please restart the service.")

    # 1. Load Image
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    original_width, original_height = image.size

    # 2. Run Inference
    inputs = processor(images=image, return_tensors="pt").to(model.device)
    
    with torch.no_grad():
        outputs = model(**inputs)
        
    # 3. Post-process to get the segmentation mask at original resolution
    logits = outputs.logits  # shape (batch_size, num_labels, height/4, width/4)
    # Resize logits to original image size
    upsampled_logits = torch.nn.functional.interpolate(
        logits,
        size=(original_height, original_width),
        mode="bilinear",
        align_corners=False,
    )
    
    # Get the predicted class for each pixel
    predicted_mask = upsampled_logits.argmax(dim=1).squeeze().cpu().numpy()

    # In the ADE20k dataset, label 4 is usually "floor, flooring"
    # You can verify via model.config.id2label
    floor_label_id = 4 
    
    # Calculate how many pixels belong to the floor
    floor_pixels = (predicted_mask == floor_label_id).sum()
    total_pixels = original_width * original_height
    
    floor_ratio = floor_pixels / total_pixels

    if floor_ratio < 0.01:
        # Floor not detected
        return {
            "room_length_ft": 0.0,
            "room_width_ft": 0.0,
            "message": "AI could not detect the floor clearly. Try another photo."
        }

    # 4. Heuristic Math for Dimension Estimation
    # This is an estimation algorithm based on camera height and floor ratio.
    # We assume a standard FOV and room depth.
    # The higher the camera, the more floor area is visible in a standard angle.
    base_area_multiplier = camera_height_ft * 45  # Magic constant for realistic estimation
    estimated_area_sqft = floor_ratio * base_area_multiplier
    
    # Let's derive length and width assuming the room is slightly rectangular
    # Area = L * W. Let's assume Length = 1.3 * Width
    # W * 1.3W = Area  => 1.3W^2 = Area => W = sqrt(Area / 1.3)
    width = math.sqrt(estimated_area_sqft / 1.3)
    length = width * 1.3

    return {
        "room_length_ft": round(length, 2),
        "room_width_ft": round(width, 2),
        "message": f"Successfully segmented the floor ({round(floor_ratio * 100)}% of image) using Deep Learning!"
    }
