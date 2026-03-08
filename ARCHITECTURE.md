# Project Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        USER BROWSER                          │
│                     http://localhost:5173                    │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ HTTP Requests
                        │ (Image Upload, API Calls)
                        │
┌───────────────────────▼─────────────────────────────────────┐
│                   REACT FRONTEND (Vite)                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Components:                                          │  │
│  │  • Header.jsx         - Top navigation                │  │
│  │  • ImageUpload.jsx    - Drag & drop upload           │  │
│  │  • DetectionResults.jsx - Canvas with bounding boxes │  │
│  │  • Statistics.jsx     - Metrics dashboard            │  │
│  │  • ConfidenceSlider.jsx - Threshold control          │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  Styling: Tailwind CSS + Custom Components                  │
│  State Management: React Hooks (useState, useEffect)        │
│  API Client: Axios                                          │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ REST API
                        │ POST /detect
                        │ GET /health
                        │
┌───────────────────────▼─────────────────────────────────────┐
│                  FASTAPI BACKEND (Python)                    │
│                    http://localhost:8000                     │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Endpoints:                                           │  │
│  │  • POST /detect       - Single image detection       │  │
│  │  • POST /batch-detect - Multiple images              │  │
│  │  • GET /health        - Server status                │  │
│  │  • GET /classes       - Available defect types       │  │
│  │  • GET /docs          - Interactive API docs         │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  Middleware: CORS, Request validation                       │
│  Image Processing: PIL, numpy                               │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ Load Model
                        │ Run Inference
                        │
┌───────────────────────▼─────────────────────────────────────┐
│              FASTER R-CNN MODEL (PyTorch)                    │
│                pcb_defect_rcnn_final.pth                     │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Architecture:                                        │  │
│  │  • Backbone: ResNet-50 FPN                           │  │
│  │  • Region Proposal Network (RPN)                     │  │
│  │  • ROI Pooling & Classification Head                 │  │
│  │  • 6 Defect Classes + Background                     │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  Input: 640x640 RGB Image → Output: Bounding Boxes + Labels │
│  Device: CUDA (if available) or CPU                         │
└──────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Image Upload Flow
```
User → Drag/Drop Image → ImageUpload Component
    → FileReader API (Preview)
    → Store in React State
    → Enable "Detect Defects" Button
```

### 2. Detection Flow
```
User Clicks "Detect" Button
    ↓
App.jsx handleDetect()
    ↓
Axios POST to /detect with FormData
    ↓
Backend receives image + confidence threshold
    ↓
Preprocess Image (PIL → Tensor)
    ↓
Model Inference (Faster R-CNN)
    ↓
Postprocess Results (Filter by threshold)
    ↓
Return JSON Response
    ↓
Frontend receives results
    ↓
DetectionResults draws bounding boxes on Canvas
    ↓
Statistics calculates metrics
    ↓
Display to User
```

### 3. Request/Response Format

**Request:**
```http
POST /detect?confidence=0.5
Content-Type: multipart/form-data

file: <binary image data>
```

**Response:**
```json
{
  "success": true,
  "image_size": {"width": 640, "height": 640},
  "total_detections": 3,
  "detections": [
    {
      "bbox": [120, 150, 200, 230],
      "class": "missing_hole",
      "class_id": 1,
      "confidence": 0.95
    }
  ],
  "defect_counts": {
    "missing_hole": 2,
    "short": 1
  },
  "confidence_threshold": 0.5
}
```

## Component Hierarchy

```
App.jsx (Root Component)
│
├── Header.jsx
│   └── Title + GitHub Link
│
├── Server Status Banner
│   └── Connection Status Indicator
│
├── Left Column (Controls)
│   ├── ImageUpload.jsx
│   │   ├── Drag & Drop Zone
│   │   ├── File Input
│   │   └── Image Preview
│   │
│   ├── ConfidenceSlider.jsx
│   │   ├── Range Input
│   │   └── Percentage Display
│   │
│   ├── Action Buttons
│   │   ├── Detect Button
│   │   └── Reset Button
│   │
│   └── Statistics.jsx
│       ├── Overall Status Card
│       ├── Image Info
│       ├── Defect Breakdown
│       └── Color Legend
│
└── Right Column (Results)
    └── DetectionResults.jsx
        ├── Canvas with Bounding Boxes
        ├── Zoom Controls
        ├── Download Button
        └── Defect List
```

## Technology Stack Details

### Frontend Stack
```
React 18.2.0
├── Vite 5.0.0           (Build tool, Dev server)
├── Tailwind CSS 3.3.5   (Styling framework)
├── Axios 1.6.0          (HTTP client)
├── Lucide React 0.294   (Icon library)
└── PostCSS + Autoprefixer (CSS processing)
```

### Backend Stack
```
Python 3.10+
├── FastAPI 0.104.1      (Web framework)
├── Uvicorn 0.24.0       (ASGI server)
├── PyTorch 2.1.0        (Deep learning)
├── torchvision 0.16.0   (Computer vision)
├── Pillow 10.1.0        (Image processing)
└── python-multipart     (File uploads)
```

## File System Structure

```
PCB DEFECT DETECT/
│
├── backend/
│   ├── app.py                 # Main FastAPI application
│   ├── requirements.txt       # Python dependencies
│   ├── Dockerfile            # Backend container
│   ├── .env.example          # Environment template
│   ├── .gitignore
│   └── models/
│       ├── .gitkeep
│       └── pcb_defect_rcnn_final.pth  # Trained model (YOU ADD THIS)
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── ImageUpload.jsx
│   │   │   ├── DetectionResults.jsx
│   │   │   ├── Statistics.jsx
│   │   │   └── ConfidenceSlider.jsx
│   │   ├── App.jsx           # Main component
│   │   ├── api.js            # API service layer
│   │   ├── main.jsx          # Entry point
│   │   └── index.css         # Global styles
│   ├── public/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── Dockerfile
│   ├── .env.example
│   └── .gitignore
│
├── docker-compose.yml        # Container orchestration
├── README.md                 # Full documentation
├── SETUP_GUIDE.md           # Quick start guide
└── ARCHITECTURE.md          # This file
```

## Deployment Architecture

### Development
```
localhost:5173 (Frontend Dev Server - Vite)
    ↓
localhost:8000 (Backend Dev Server - Uvicorn)
```

### Production (Docker)
```
Internet
    ↓
┌─────────────────────┐
│   Nginx/Traefik     │  (Optional reverse proxy)
│   Port 80/443       │
└─────────┬───────────┘
          │
    ┌─────┴─────┐
    │           │
    ▼           ▼
[Frontend]  [Backend]
 Port 3000  Port 8000
 (Node)     (Python)
```

### Cloud Deployment Options

**Option 1: Split Deployment**
```
Frontend (Static): Vercel/Netlify
Backend (API): Render/Railway/Heroku
Model Storage: S3/Cloud Storage
```

**Option 2: Containerized**
```
Google Cloud Run / AWS ECS / Azure Container Apps
├── Frontend Container
└── Backend Container (with model)
```

**Option 3: Serverless**
```
Frontend: Vercel Edge
Backend: AWS Lambda + API Gateway
Model: Lambda Layers (if <250MB) or EFS mount
```

## Security Considerations

- CORS configured for specific origins
- File type validation (images only)
- File size limits (configurable)
- Input sanitization
- Error handling (no sensitive info in errors)
- Environment variables for secrets
- Model file not in version control

## Performance Optimizations

### Frontend
- Code splitting (Vite automatic)
- Image preview optimization
- Canvas rendering optimizations
- Lazy loading components
- Production build minification

### Backend
- Model loaded once at startup
- Async endpoint handlers
- Response compression
- Connection pooling
- GPU acceleration (if available)

## Monitoring & Logging

### Backend Logging
```python
logging.basicConfig(level=logging.INFO)
logger.info(f"Processed image: {filename}")
logger.error(f"Error: {str(e)}")
```

### Frontend Monitoring
- Browser console logs
- Error boundaries
- API call tracking
- Performance monitoring (Web Vitals)

## Extension Points

Easy to add:
- User authentication (JWT)
- Database for history (PostgreSQL)
- Batch processing queue (Celery)
- WebSocket for real-time updates
- Multiple model versions
- A/B testing
- Analytics dashboard
- PDF report generation
- Email notifications
- Mobile app (React Native)

---

**Built with modern web technologies for scalability and maintainability**
