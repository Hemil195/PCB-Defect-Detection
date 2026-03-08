import { Gauge } from 'lucide-react';

function ConfidenceSlider({ value, onChange, disabled }) {
  const percentage = Math.round(value * 100);

  return (
    <div className="card">
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
        <Gauge className="w-5 h-5 text-primary-600" />
        Confidence Threshold
      </h3>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">
            Minimum confidence:
          </span>
          <span className="text-2xl font-bold text-primary-600">
            {percentage}%
          </span>
        </div>

        <input
          type="range"
          min="0"
          max="100"
          value={percentage}
          onChange={(e) => onChange(Number(e.target.value) / 100)}
          disabled={disabled}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50 slider"
          style={{
            background: `linear-gradient(to right, #0ea5e9 0%, #0ea5e9 ${percentage}%, #e5e7eb ${percentage}%, #e5e7eb 100%)`
          }}
        />

        <div className="flex justify-between text-xs text-gray-500">
          <span>Less strict (0%)</span>
          <span>More strict (100%)</span>
        </div>

        <p className="text-xs text-gray-600 leading-relaxed">
          Higher values show only high-confidence detections. Lower values may show more potential defects.
        </p>
      </div>
    </div>
  );
}

export default ConfidenceSlider;
