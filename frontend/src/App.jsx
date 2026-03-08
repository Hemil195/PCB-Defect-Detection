import { useState, useEffect } from 'react';
import Header from './components/Header';
import ImageUpload from './components/ImageUpload';
import DetectionResults from './components/DetectionResults';
import Statistics from './components/Statistics';
import ConfidenceSlider from './components/ConfidenceSlider';
import { apiService } from './api';
import { AlertCircle, Wifi, WifiOff } from 'lucide-react';

function App() {
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [detections, setDetections] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [confidence, setConfidence] = useState(0.5);
  const [serverStatus, setServerStatus] = useState('checking');

  // Check server health on mount
  useEffect(() => {
    checkServerHealth();
  }, []);

  const checkServerHealth = async () => {
    try {
      const health = await apiService.checkHealth();
      setServerStatus(health.model_loaded ? 'online' : 'model_not_loaded');
    } catch (err) {
      setServerStatus('offline');
    }
  };

  const handleImageSelect = (file) => {
    setImage(file);
    setError(null);
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDetect = async () => {
    if (!image) {
      setError('Please select an image first');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await apiService.detectDefects(image, confidence);
      setDetections(result);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to detect defects. Please check if the backend server is running.');
      console.error('Detection error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImage(null);
    setImagePreview(null);
    setDetections(null);
    setError(null);
  };

  return (
    <div className="min-h-screen pb-12">
      <Header />

      {/* Server Status Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
        {serverStatus === 'offline' && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg flex items-center gap-3">
            <WifiOff className="w-5 h-5 text-red-600" />
            <div>
              <p className="text-sm font-medium text-red-800">Backend server is offline</p>
              <p className="text-xs text-red-600">Please start the backend server on port 8000</p>
            </div>
          </div>
        )}
        {serverStatus === 'model_not_loaded' && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600" />
            <div>
              <p className="text-sm font-medium text-yellow-800">Model not loaded</p>
              <p className="text-xs text-yellow-600">Check if the model file exists in backend/models/</p>
            </div>
          </div>
        )}
        {serverStatus === 'online' && (
          <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded-r-lg flex items-center gap-3">
            <Wifi className="w-5 h-5 text-green-600" />
            <p className="text-sm font-medium text-green-800">System ready</p>
          </div>
        )}
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Upload & Controls */}
          <div className="lg:col-span-1 space-y-6">
            <ImageUpload
              onImageSelect={handleImageSelect}
              disabled={loading}
            />

            {image && (
              <>
                <ConfidenceSlider
                  value={confidence}
                  onChange={setConfidence}
                  disabled={loading}
                />

                <div className="space-y-3">
                  <button
                    onClick={handleDetect}
                    disabled={loading || serverStatus !== 'online'}
                    className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                        Detecting...
                      </span>
                    ) : (
                      'Detect Defects'
                    )}
                  </button>

                  <button
                    onClick={handleReset}
                    disabled={loading}
                    className="w-full btn-secondary disabled:opacity-50"
                  >
                    Reset
                  </button>
                </div>
              </>
            )}

            {detections && (
              <Statistics
                detections={detections}
                confidence={confidence}
              />
            )}
          </div>

          {/* Right Column - Results */}
          <div className="lg:col-span-2">
            <DetectionResults
              image={imagePreview}
              detections={detections}
              loading={loading}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
