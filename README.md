# PCB Defect Detection System

Professional web application for detecting PCB defects using Faster R-CNN deep learning model with React frontend and FastAPI backend.

![PCB Defect Detection](https://img.shields.io/badge/AI-Faster%20R--CNN-blue)
![React](https://img.shields.io/badge/React-18.2-61dafb)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688)
![PyTorch](https://img.shields.io/badge/PyTorch-2.1-ee4c2c)

## Features

- **Real-time PCB Defect Detection** using Faster R-CNN
- **Professional Modern UI** with React + Tailwind CSS
- **6 Defect Types Detection:**
  - Missing Hole
  - Mouse Bite
  - Open Circuit
  - Short Circuit
  - Spur
  - Spurious Copper
- **Interactive Results** with bounding boxes and confidence scores
- **Adjustable Confidence Threshold**
- **Zoom & Download** detection results
- **Statistics Dashboard** with defect breakdown
- **REST API** for integration

## Tech Stack

### Frontend
- React 18 with Vite
- Tailwind CSS for styling
- Axios for API calls
- Lucide React for icons

### Backend
- FastAPI (Python)
- PyTorch + torchvision
- Faster R-CNN ResNet-50 FPN
- CORS middleware enabled

## Project Structure

```
PCB DEFECT DETECT/
├── backend/
│   ├── app.py                  # FastAPI server
│   ├── requirements.txt        # Python dependencies
│   ├── Dockerfile             # Backend container
│   ├── models/
│   │   └── .gitkeep           # Place your .pth model here
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── Header.jsx
│   │   │   ├── ImageUpload.jsx
│   │   │   ├── DetectionResults.jsx
│   │   │   ├── Statistics.jsx
│   │   │   └── ConfidenceSlider.jsx
│   │   ├── App.jsx            # Main app
│   │   ├── api.js             # API service
│   │   └── index.css          # Tailwind styles
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── Dockerfile             # Frontend container
│
├── docker-compose.yml         # Orchestration
└── README.md
```

## Installation & Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- Your trained model file (`pcb_defect_rcnn_final.pth`)

### Option 1: Manual Setup (Development)

#### Backend Setup

1. Navigate to backend directory:
```powershell
cd backend
```

2. Create virtual environment:
```powershell
python -m venv venv
.\venv\Scripts\Activate
```

3. Install dependencies:
```powershell
pip install -r requirements.txt
```

4. **IMPORTANT:** Place your trained model:
```
backend/models/pcb_defect_rcnn_final.pth
```
Download from Kaggle after training and place in `backend/models/` directory.

5. Start backend server:
```powershell
python app.py
```
Backend will run on http://localhost:8000

#### Frontend Setup

1. Open new terminal and navigate to frontend:
```powershell
cd frontend
```

2. Install dependencies:
```powershell
npm install
```

3. Start development server:
```powershell
npm run dev
```
Frontend will run on http://localhost:5173

### Option 2: Docker Setup (Production)

1. **Place your model** in `backend/models/pcb_defect_rcnn_final.pth`

2. Build and run containers:
```powershell
docker-compose up --build
```

3. Access application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Usage

### Web Interface

1. **Upload Image:**
   - Drag & drop PCB image or click to browse
   - Supports JPG, PNG formats

2. **Adjust Confidence:**
   - Use slider to set detection threshold (0-100%)
   - Higher = stricter detection

3. **Detect Defects:**
   - Click "Detect Defects" button
   - Wait for analysis (few seconds)

4. **View Results:**
   - Colored bounding boxes on image
   - Defect list with confidence scores
   - Statistics dashboard
   - Zoom in/out for details
   - Download annotated image

### API Endpoints

#### Health Check
```
GET /health
```

#### Detect Defects
```
POST /detect
Content-Type: multipart/form-data

Parameters:
- file: Image file
- confidence: float (0.0-1.0)

Response:
{
  "success": true,
  "total_detections": 3,
  "detections": [
    {
      "bbox": [x1, y1, x2, y2],
      "class": "missing_hole",
      "class_id": 1,
      "confidence": 0.95
    }
  ],
  "defect_counts": {...}
}
```

#### Get Classes
```
GET /classes
```

### Example API Call (Python)

```python
import requests

url = "http://localhost:8000/detect"
files = {"file": open("pcb_image.jpg", "rb")}
params = {"confidence": 0.5}

response = requests.post(url, files=files, params=params)
result = response.json()

print(f"Found {result['total_detections']} defects")
for detection in result['detections']:
    print(f"- {detection['class']}: {detection['confidence']:.2%}")
```

### Example API Call (JavaScript)

```javascript
const formData = new FormData();
formData.append('file', imageFile);

const response = await fetch('http://localhost:8000/detect?confidence=0.5', {
  method: 'POST',
  body: formData
});

const result = await response.json();
console.log(`Found ${result.total_detections} defects`);
```

## Model Information

- **Architecture:** Faster R-CNN with ResNet-50 FPN backbone
- **Training:** Transfer learning from COCO dataset
- **Classes:** 6 PCB defect types
- **Input Size:** 640×640 pixels (resized automatically)
- **Framework:** PyTorch + torchvision

### Model Training

The model was trained using the notebook in this repository:
```
pcb_defect_rcnn_kaggle.ipynb
```

Train on Kaggle (2 hours on GPU):
1. Upload dataset to Kaggle
2. Run notebook with GPU enabled
3. Download `pcb_defect_rcnn_final.pth`
4. Place in `backend/models/`

## Deployment

### Deployment Options

1. **Hugging Face Spaces** (FREE with GPU)
   - Upload backend as Gradio app
   - Deploy frontend on Vercel/Netlify

2. **Vercel + Render**
   - Frontend: Vercel (FREE)
   - Backend: Render ($7/month)

3. **Google Cloud Run**
   - Full stack deployment
   - Auto-scaling

4. **Docker + VPS**
   - DigitalOcean, Linode, AWS EC2
   - Full control

### Environment Variables

**Backend (.env):**
```
PORT=8000
HOST=0.0.0.0
MODEL_PATH=models/pcb_defect_rcnn_final.pth
CONFIDENCE_THRESHOLD=0.5
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

**Frontend (.env):**
```
VITE_API_URL=http://localhost:8000
```

## Development

### Frontend Development
```powershell
cd frontend
npm run dev       # Start dev server
npm run build     # Build for production
npm run preview   # Preview production build
```

### Backend Development
```powershell
cd backend
python app.py     # Start with auto-reload

# OR with uvicorn directly
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

### API Documentation

FastAPI automatically generates interactive docs:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Troubleshooting

### Backend Issues

**Model not loading:**
```
Error: Model file not found
Solution: Place pcb_defect_rcnn_final.pth in backend/models/
```

**CUDA out of memory:**
```
Solution: Model will automatically use CPU if GPU unavailable
```

**CORS errors:**
```
Solution: Check ALLOWED_ORIGINS in backend/.env
```

### Frontend Issues

**Cannot connect to backend:**
```
Solution: Ensure backend is running on port 8000
Check VITE_API_URL in frontend/.env
```

**Build errors:**
```
Solution: Delete node_modules and reinstall
npm install --legacy-peer-deps
```

## Performance

- **Inference Time:** 2-5 seconds per image (CPU)
- **Inference Time:** 0.5-1 second per image (GPU)
- **Model Size:** ~160 MB
- **Supported Image Sizes:** Any (auto-resized to 640×640)

## Screenshots

### Main Interface
![Main Interface](screenshots/main_interface.png)

### Detection Results
![Detection Results](screenshots/detection_results.png)

### Statistics Dashboard
![Statistics](screenshots/statistics.png)

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## License

This project is licensed under the MIT License.

## Acknowledgments

- Dataset: PCB Defect Detection from Roboflow
- Model: PyTorch Faster R-CNN implementation
- Icons: Lucide React
- UI Framework: Tailwind CSS

## Contact

For questions or issues, please open an issue on GitHub.

---

**Built with ❤️ for PCB Quality Control**
