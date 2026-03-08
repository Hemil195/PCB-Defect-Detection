import { BarChart3, AlertTriangle, CheckCircle, Info } from 'lucide-react';

const DEFECT_COLORS = {
  missing_hole: '#ef4444',
  mouse_bite: '#f59e0b',
  open_circuit: '#10b981',
  short: '#3b82f6',
  spur: '#8b5cf6',
  spurious_copper: '#ec4899',
};

function Statistics({ detections, confidence }) {
  if (!detections) return null;

  const { total_detections, defect_counts, image_size } = detections;

  return (
    <div className="card">
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-primary-600" />
        Detection Summary
      </h3>

      <div className="space-y-4">
        {/* Overall Status */}
        <div className={`p-4 rounded-lg ${total_detections > 0 ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}>
          <div className="flex items-center gap-3">
            {total_detections > 0 ? (
              <>
                <AlertTriangle className="w-6 h-6 text-red-600" />
                <div>
                  <p className="font-semibold text-red-900">Defects Found</p>
                  <p className="text-sm text-red-700">{total_detections} defect(s) detected</p>
                </div>
              </>
            ) : (
              <>
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
                  <p className="font-semibold text-green-900">PCB Passed</p>
                  <p className="text-sm text-green-700">No defects detected</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Image Info */}
        <div className="bg-gray-50 p-3 rounded-lg">
          <p className="text-xs font-semibold text-gray-600 mb-2 flex items-center gap-1">
            <Info className="w-3 h-3" />
            IMAGE INFO
          </p>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Size:</span>
              <span className="font-medium">{image_size.width} × {image_size.height}px</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Threshold:</span>
              <span className="font-medium">{Math.round(confidence * 100)}%</span>
            </div>
          </div>
        </div>

        {/* Defect Breakdown */}
        {total_detections > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-3">DEFECT BREAKDOWN</p>
            <div className="space-y-2">
              {Object.entries(defect_counts).map(([defect, count]) => {
                const percentage = (count / total_detections) * 100;
                const color = DEFECT_COLORS[defect] || '#6b7280';
                
                return (
                  <div key={defect}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium capitalize text-gray-700">
                        {defect.replace(/_/g, ' ')}
                      </span>
                      <span className="font-bold text-gray-900">{count}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: color
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Color Legend */}
        {total_detections > 0 && (
          <div className="pt-3 border-t border-gray-200">
            <p className="text-xs font-semibold text-gray-600 mb-2">COLOR LEGEND</p>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(DEFECT_COLORS).map(([defect, color]) => (
                <div key={defect} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-xs text-gray-700 capitalize">
                    {defect.replace(/_/g, ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Statistics;
