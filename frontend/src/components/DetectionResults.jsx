import { useEffect, useRef, useState } from 'react';
import { ImageOff, Loader2, ZoomIn, ZoomOut, Download } from 'lucide-react';

const DEFECT_COLORS = {
  missing_hole: '#ef4444',     // red-500
  mouse_bite: '#f59e0b',       // amber-500
  open_circuit: '#10b981',     // emerald-500
  short: '#3b82f6',            // blue-500
  spur: '#8b5cf6',             // violet-500
  spurious_copper: '#ec4899',  // pink-500
};

function DetectionResults({ image, detections, loading }) {
  const canvasRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [selectedDefect, setSelectedDefect] = useState(null);

  useEffect(() => {
    if (image && detections && canvasRef.current) {
      drawDetections();
    }
  }, [image, detections, zoom]);

  const drawDetections = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Set canvas size
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw image
      ctx.drawImage(img, 0, 0);

      // Draw bounding boxes
      if (detections?.detections) {
        detections.detections.forEach((detection, idx) => {
          const [x1, y1, x2, y2] = detection.bbox;
          const color = DEFECT_COLORS[detection.class] || '#ff0000';

          // Draw box
          ctx.strokeStyle = color;
          ctx.lineWidth = 3;
          ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);

          // Draw filled background for label
          const label = `${detection.class} (${(detection.confidence * 100).toFixed(0)}%)`;
          ctx.font = 'bold 14px Arial';
          const textWidth = ctx.measureText(label).width;
          
          ctx.fillStyle = color;
          ctx.fillRect(x1, y1 - 25, textWidth + 12, 23);

          // Draw label text
          ctx.fillStyle = 'white';
          ctx.fillText(label, x1 + 6, y1 - 7);

          // Draw index number
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x1 + 15, y1 + 15, 12, 0, 2 * Math.PI);
          ctx.fill();
          ctx.fillStyle = 'white';
          ctx.font = 'bold 12px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(idx + 1, x1 + 15, y1 + 20);
          ctx.textAlign = 'left';
        });
      }
    };

    img.src = image;
  };

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 0.5));
  const handleResetZoom = () => setZoom(1);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    const link = document.createElement('a');
    link.download = `pcb_detection_result_${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  if (loading) {
    return (
      <div className="card h-[600px] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-primary-600 animate-spin mx-auto mb-4" />
          <p className="text-lg font-semibold text-gray-700">
            Analyzing PCB image...
          </p>
          <p className="text-sm text-gray-500 mt-2">
            This may take a few seconds
          </p>
        </div>
      </div>
    );
  }

  if (!image) {
    return (
      <div className="card h-[600px] flex items-center justify-center">
        <div className="text-center text-gray-400">
          <ImageOff className="w-20 h-20 mx-auto mb-4" />
          <p className="text-lg font-semibold">No image uploaded</p>
          <p className="text-sm mt-2">Upload a PCB image to detect defects</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">
            Detection Results
          </h2>
          
          {detections && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleZoomOut}
                className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={handleResetZoom}
                className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium transition-colors"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                onClick={handleZoomIn}
                className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={handleDownload}
                className="p-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
                title="Download Result"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="bg-gray-50 rounded-lg overflow-auto max-h-[500px] border-2 border-gray-200">
          <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}>
            <canvas
              ref={canvasRef}
              className="max-w-full h-auto"
            />
          </div>
        </div>
      </div>

      {detections && detections.detections?.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            Detected Defects ({detections.total_detections})
          </h3>
          
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {detections.detections.map((detection, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                onClick={() => setSelectedDefect(idx)}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
                    style={{ backgroundColor: DEFECT_COLORS[detection.class] }}
                  >
                    {idx + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {detection.class.replace(/_/g, ' ').toUpperCase()}
                    </p>
                    <p className="text-xs text-gray-500">
                      Position: ({Math.round(detection.bbox[0])}, {Math.round(detection.bbox[1])})
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">
                    {(detection.confidence * 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-500">confidence</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {detections && detections.total_detections === 0 && (
        <div className="card text-center py-8">
          <div className="text-green-600 mb-2">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-lg font-semibold text-gray-900">No defects detected!</p>
          <p className="text-sm text-gray-500 mt-1">This PCB appears to be defect-free</p>
        </div>
      )}
    </div>
  );
}

export default DetectionResults;
