import React from 'react';

const Card = ({
  children,
  title,
  subtitle,
  icon,
  actions,
  hover = false,
  className = '',
  onClick,
}) => {
  return (
    <div
      className={`
        ${hover ? 'card-hover cursor-pointer' : 'card'}
        ${className}
      `}
      onClick={onClick}
    >
      {(title || icon || actions) && (
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {icon && (
              <div className="text-2xl">{icon}</div>
            )}
            <div>
              {title && (
                <h3 className="text-lg font-semibold text-gray-900">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>
          {actions && <div className="flex gap-2">{actions}</div>}
        </div>
      )}
      
      {children}
    </div>
  );
};

export default Card;