import cv2
import numpy as np
import requests
import io
import math

def process_visualization(room_img_bytes: bytes, tile_url: str, points: list):
    """
    Overlays a tile pattern onto a room image using perspective transform.
    points: list of 4 dicts [{'x': 0.1, 'y': 0.5}, ...] representing percentages of width/height
    """
    try:
        # 1. Load the room image
        nparr = np.frombuffer(room_img_bytes, np.uint8)
        room_img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if room_img is None:
            raise ValueError("Could not decode room image.")
            
        h, w = room_img.shape[:2]

        # 2. Convert points (percentages) to actual pixel coordinates
        pts_dst = np.array([
            [int(p['x'] * w), int(p['y'] * h)] for p in points
        ], dtype=np.float32)

        # 3. Load the tile image from URL
        response = requests.get(tile_url)
        response.raise_for_status()
        tile_arr = np.frombuffer(response.content, np.uint8)
        tile_img = cv2.imdecode(tile_arr, cv2.IMREAD_COLOR)
        if tile_img is None:
            raise ValueError("Could not decode tile image from URL.")

        # 4. Generate a large repeating tile pattern (mosaic)
        # We estimate how large the pattern needs to be based on the bounding box of the points
        x_coords = pts_dst[:, 0]
        y_coords = pts_dst[:, 1]
        target_w = int(np.max(x_coords) - np.min(x_coords))
        target_h = int(np.max(y_coords) - np.min(y_coords))
        
        # Make the pattern larger than the bounding box to account for perspective stretching
        pattern_w = max(target_w * 2, tile_img.shape[1] * 4)
        pattern_h = max(target_h * 2, tile_img.shape[0] * 4)
        
        # Calculate how many times to repeat
        reps_x = math.ceil(pattern_w / tile_img.shape[1])
        reps_y = math.ceil(pattern_h / tile_img.shape[0])
        
        mosaic = np.tile(tile_img, (reps_y, reps_x, 1))
        # Crop mosaic to exactly pattern_w x pattern_h
        mosaic = mosaic[:pattern_h, :pattern_w]

        # 5. Calculate Homography
        # Source points are the 4 corners of our flat mosaic
        pts_src = np.array([
            [0, 0],
            [pattern_w - 1, 0],
            [pattern_w - 1, pattern_h - 1],
            [0, pattern_h - 1]
        ], dtype=np.float32)
        
        # Ensure destination points are ordered: Top-Left, Top-Right, Bottom-Right, Bottom-Left
        # Usually user clicks in order, but we trust the input order for now.
        matrix, _ = cv2.findHomography(pts_src, pts_dst)

        # 6. Warp the mosaic onto a blank canvas of the room size
        warped_mosaic = cv2.warpPerspective(mosaic, matrix, (w, h))

        # 7. Create a mask of the polygon
        mask = np.zeros((h, w), dtype=np.uint8)
        cv2.fillConvexPoly(mask, pts_dst.astype(np.int32), 255)

        # 8. Blend the warped mosaic with the original room image
        
        # Convert images to float32 for blending
        room_float = room_img.astype(float) / 255.0
        warped_float = warped_mosaic.astype(float) / 255.0
        
        # Create 3-channel mask
        mask_3c = cv2.cvtColor(mask, cv2.COLOR_GRAY2BGR).astype(float) / 255.0

        # The user requested NO background color or shadows from the original floor.
        # So we just use the pure, unblended tile texture.
        blended = warped_float

        # Combine using the mask
        final_img = (room_float * (1 - mask_3c)) + (blended * mask_3c)
        final_img = (final_img * 255).astype(np.uint8)

        # 9. Encode back to JPEG
        is_success, buffer = cv2.imencode(".jpg", final_img)
        if not is_success:
            raise ValueError("Failed to encode final image.")

        return io.BytesIO(buffer)

    except Exception as e:
        print(f"Error in process_visualization: {e}")
        raise e
