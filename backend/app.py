"""
PCB Defect Detection - FastAPI Backend
Professional REST API for Faster R-CNN model inference
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from PIL import Image
import torch
import torchvision
from torchvision.models.detection import FasterRCNN
from torchvision.models.detection.rpn import AnchorGenerator
import io
import numpy as np
from typing import List, Dict
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="PCB Defect Detection API",
    description="Faster R-CNN based PCB defect detection system",
    version="1.0.0"
)

# CORS middleware - allows frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Model configuration
CLASSES = ['background', 'missing_hole', 'mouse_bite', 'open_circuit', 'short', 'spur', 'spurious_copper']
NUM_CLASSES = len(CLASSES)
DEVICE = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
CONFIDENCE_THRESHOLD = 0.5

# Global model variable
model = None

def get_model(num_classes):
    """Build Faster R-CNN model architecture"""
    backbone = torchvision.models.resnet50(weights='DEFAULT')
    backbone = torch.nn.Sequential(*list(backbone.children())[:-2])
    backbone.out_channels = 2048
    
    anchor_generator = AnchorGenerator(
        sizes=((32, 64, 128, 256, 512),),
        aspect_ratios=((0.5, 1.0, 2.0),)
    )
    
    roi_pooler = torchvision.ops.MultiScaleRoIAlign(
        featmap_names=['0'],
        output_size=7,
        sampling_ratio=2
    )
    
    model = FasterRCNN(
        backbone,
        num_classes=num_classes,
        rpn_anchor_generator=anchor_generator,
        box_roi_pool=roi_pooler
    )
    
    return model

def load_model():
    """Load trained model at startup"""
    global model
    try:
        logger.info("Loading model...")
        
        # Try multiple possible model locations
        model_paths = [
            'models/final_pcb_model.pth',           # backend/models/
            '../final_pcb_model.pth',                # project root
            'final_pcb_model.pth'                    # same directory as app.py
        ]
        
        model_path = None
        for path in model_paths:
            if os.path.exists(path):
                model_path = path
                logger.info(f"Found model at: {path}")
                break
        
        if model_path is None:
            raise FileNotFoundError("Model file not found")
        
        checkpoint = torch.load(model_path, map_location=DEVICE)
        
        model = get_model(NUM_CLASSES)
        model.load_state_dict(checkpoint['model_state_dict'])
        model.to(DEVICE)
        model.eval()
        
        logger.info(f"Model loaded successfully on {DEVICE}")
        logger.info(f"Model trained for {checkpoint.get('epoch', 'unknown')} epochs")
        return True
    except FileNotFoundError:
        logger.error("Model file 'final_pcb_model.pth' not found")
        logger.error("Please place your trained model in one of these locations:")
        logger.error("  1. backend/models/final_pcb_model.pth")
        logger.error("  2. Project root/final_pcb_model.pth")
        return False
    except Exception as e:
        logger.error(f"Error loading model: {str(e)}")
        return False

@app.on_event("startup")
async def startup_event():
    """Load model when server starts"""
    success = load_model()
    if not success:
        logger.warning("Server started but model not loaded!")

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "online",
        "model_loaded": model is not None,
        "device": str(DEVICE),
        "classes": CLASSES[1:]  # Exclude background
    }

@app.get("/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy" if model is not None else "model_not_loaded",
        "model_loaded": model is not None,
        "device": str(DEVICE),
        "cuda_available": torch.cuda.is_available(),
        "num_classes": NUM_CLASSES - 1
    }

def preprocess_image(image: Image.Image):
    """Preprocess image for model input"""
    # Convert to RGB if needed
    if image.mode != 'RGB':
        image = image.convert('RGB')
    
    # Convert to tensor and normalize
    image_tensor = torchvision.transforms.functional.to_tensor(image)
    
    return image_tensor

def postprocess_predictions(predictions: Dict, conf_threshold: float = CONFIDENCE_THRESHOLD):
    """Convert model predictions to JSON-serializable format"""
    boxes = predictions['boxes'].cpu().numpy()
    labels = predictions['labels'].cpu().numpy()
    scores = predictions['scores'].cpu().numpy()
    
    # Filter by confidence threshold
    mask = scores >= conf_threshold
    boxes = boxes[mask]
    labels = labels[mask]
    scores = scores[mask]
    
    detections = []
    for box, label, score in zip(boxes, labels, scores):
        detections.append({
            'bbox': [float(x) for x in box],  # [x1, y1, x2, y2]
            'class': CLASSES[int(label)],
            'class_id': int(label),
            'confidence': float(score)
        })
    
    return detections

@app.post("/detect")
async def detect_defects(
    file: UploadFile = File(...),
    confidence: float = CONFIDENCE_THRESHOLD
):
    """
    Detect PCB defects in uploaded image
    
    Args:
        file: Image file (JPG, PNG)
        confidence: Confidence threshold (0.0 - 1.0)
    
    Returns:
        JSON with detections and metadata
    """
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model not loaded. Please check server logs."
        )
    
    # Validate file type
    if not file.content_type.startswith('image/'):
        raise HTTPException(
            status_code=400,
            detail="File must be an image"
        )
    
    try:
        # Read and process image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        original_size = image.size  # (width, height)
        
        # Preprocess
        image_tensor = preprocess_image(image).to(DEVICE)
        
        # Run inference
        with torch.no_grad():
            predictions = model([image_tensor])[0]
        
        # Postprocess
        detections = postprocess_predictions(predictions, confidence)
        
        # Calculate statistics
        defect_counts = {}
        for det in detections:
            class_name = det['class']
            defect_counts[class_name] = defect_counts.get(class_name, 0) + 1
        
        response = {
            "success": True,
            "image_size": {
                "width": original_size[0],
                "height": original_size[1]
            },
            "total_detections": len(detections),
            "detections": detections,
            "defect_counts": defect_counts,
            "confidence_threshold": confidence
        }
        
        logger.info(f"Processed image: {file.filename}, found {len(detections)} defects")
        
        return JSONResponse(content=response)
        
    except Exception as e:
        logger.error(f"Error processing image: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Error processing image: {str(e)}"
        )

@app.post("/batch-detect")
async def batch_detect(
    files: List[UploadFile] = File(...),
    confidence: float = CONFIDENCE_THRESHOLD
):
    """
    Detect defects in multiple images
    
    Args:
        files: List of image files
        confidence: Confidence threshold
    
    Returns:
        List of detection results
    """
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model not loaded"
        )
    
    results = []
    
    for file in files:
        try:
            contents = await file.read()
            image = Image.open(io.BytesIO(contents))
            image_tensor = preprocess_image(image).to(DEVICE)
            
            with torch.no_grad():
                predictions = model([image_tensor])[0]
            
            detections = postprocess_predictions(predictions, confidence)
            
            results.append({
                "filename": file.filename,
                "success": True,
                "detections": detections,
                "total_detections": len(detections)
            })
            
        except Exception as e:
            results.append({
                "filename": file.filename,
                "success": False,
                "error": str(e)
            })
    
    return JSONResponse(content={"results": results})

@app.get("/classes")
async def get_classes():
    """Get list of defect classes"""
    return {
        "classes": CLASSES[1:],  # Exclude background
        "num_classes": NUM_CLASSES - 1
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
