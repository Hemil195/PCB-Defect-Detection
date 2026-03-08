# Quick Setup Guide

## Step-by-Step Instructions

### Step 1: Get Your Model File

1. Train your model on Kaggle using `pcb_defect_rcnn_kaggle.ipynb`
2. After training completes, download `pcb_defect_rcnn_final.pth` from Kaggle output
3. Place the model file in: `backend/models/pcb_defect_rcnn_final.pth`

### Step 2: Backend Setup

```powershell
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate

# Install dependencies
pip install -r requirements.txt

# Start backend server
python app.py
```

Backend will start on: http://localhost:8000

Test it: http://localhost:8000/health

### Step 3: Frontend Setup (New Terminal)

```powershell
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will start on: http://localhost:5173

### Step 4: Use the Application

1. Open your browser to: http://localhost:5173
2. Upload a PCB image
3. Adjust confidence threshold if needed
4. Click "Detect Defects"
5. View results with bounding boxes
6. Download annotated image

## Quick Test

### Test Backend API

```powershell
# Test health endpoint
curl http://localhost:8000/health

# Test with image (PowerShell)
$formData = @{file = Get-Item "path\to\your\pcb_image.jpg"}
Invoke-RestMethod -Uri "http://localhost:8000/detect" -Method Post -Form $formData
```

### Expected Folder Structure

```
PCB DEFECT DETECT/
├── backend/
│   ├── venv/                          # ✅ Created after setup
│   ├── models/
│   │   └── pcb_defect_rcnn_final.pth  # ⚠️ YOU MUST ADD THIS
│   ├── app.py
│   └── requirements.txt
│
├── frontend/
│   ├── node_modules/                  # ✅ Created after npm install
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Common Issues

### "Model file not found"
**Problem:** Backend can't find the model  
**Solution:** Make sure `pcb_defect_rcnn_final.pth` is in `backend/models/`

### "Connection refused" on frontend
**Problem:** Backend not running  
**Solution:** Start backend first: `cd backend && python app.py`

### "Module not found" errors
**Problem:** Dependencies not installed  
**Solution:** 
- Backend: `pip install -r requirements.txt`
- Frontend: `npm install`

### PyTorch installation issues
**Problem:** PyTorch failing to install  
**Solution:** Install PyTorch separately:
```powershell
# CPU version (faster install, slower inference)
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu

# GPU version (if you have NVIDIA GPU)
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu118
```

## Development Tips

### Hot Reload
Both frontend and backend support hot reload:
- **Frontend:** Vite automatically reloads on file changes
- **Backend:** Restart server after changes, or use uvicorn with reload:
  ```powershell
  uvicorn app:app --reload
  ```

### API Documentation
FastAPI provides interactive docs:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Build for Production

**Frontend:**
```powershell
cd frontend
npm run build
# Output in: frontend/dist/
```

**Deploy Frontend Build:**
```powershell
npm run preview  # Test production build locally
```

## Docker Setup (Alternative)

If you prefer Docker:

```powershell
# Make sure model is in backend/models/
# Then run:
docker-compose up --build
```

Access:
- Frontend: http://localhost:3000
- Backend: http://localhost:8000

## Need Help?

1. Check backend logs in terminal
2. Check browser console (F12) for frontend errors
3. Verify model file exists and is correct format
4. Ensure both servers are running
5. Check firewall/antivirus isn't blocking ports 8000 or 5173

## Next Steps

Once everything works:
- Customize UI colors in `frontend/tailwind.config.js`
- Add more endpoints in `backend/app.py`
- Deploy to production (see README.md)
- Add authentication if needed
