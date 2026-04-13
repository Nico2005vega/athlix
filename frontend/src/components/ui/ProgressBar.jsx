import React from 'react';

const ProgressBar = ({
    value,
    max = 100,
    label,
    showPercentage = true,
    color = 'primary',
    size = 'md',
    animated = false,
}) => {
    const percentage = Math.min((value / max) * 100, 100);

    const colors = {
        primary: 'bg-primary-500',
        success: 'bg-success',
        warning: 'bg-warning',
        danger: 'bg-danger',
    };

    const sizes = {
        sm: 'h-1.5',
        md: 'h-2',
        lg: 'h-3',
    };

    return (
        <div className="w-full">
            {(label || showPercentage) && (
                <div className="flex justify-between items-center mb-2">
                    {label && (
                        <span className="text-sm font-medium text-gray-700">{label}</span>
                    )}
                    {showPercentage && (
                        <span className="text-sm font-semibold text-gray-900">
                            {Math.round(percentage)}%
                        </span>
                    )}
                </div>
            )}

            <div className={`progress-bar ${sizes[size]}`}>
                <div
                    className={`
            progress-fill
            ${colors[color]}
            ${animated ? 'animate-pulse-slow' : ''}
          `}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
};

export default ProgressBar;