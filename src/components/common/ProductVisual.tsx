import React from 'react';
import cylinderRedImg from '../../assets/images/regenerated_image_1790695459902.png';
import smartRegulatorImg from '../../assets/images/regenerated_image_1790774554245.png';
import detectorImg from '../../assets/images/regenerated_image_1790774555547.png';
import miniCylinderImg from '../../assets/images/lpg_mini_cylinder_1790698690128.jpg';

interface ProductVisualProps {
  type: string;
  className?: string;
  size?: number;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  type,
  className = '',
  size = 64,
}) => {
  const isFull = className.includes('w-full') || className.includes('h-full');
  const baseContainerStyle = isFull
    ? { width: '100%', height: '100%' }
    : { width: size, height: size };

  switch (type) {
    case 'regulator-smart':
    case 'regulator':
    case 'regulator-pink':
      return (
        <div
          className={`relative flex items-center justify-center select-none ${className}`}
          style={baseContainerStyle}
        >
          <img
            src={smartRegulatorImg}
            alt="LEAKX Smart Gas Regulator"
            className="w-full h-full max-h-full max-w-full object-contain rounded-lg filter drop-shadow-sm hover:scale-105 transition-transform duration-200"
            loading="lazy"
          />
        </div>
      );

    case 'detector':
    case 'sensor':
      return (
        <div
          className={`relative flex items-center justify-center select-none ${className}`}
          style={baseContainerStyle}
        >
          <img
            src={detectorImg}
            alt="LPG Gas Leakage Detector"
            className="w-full h-full max-h-full max-w-full object-contain rounded-lg filter drop-shadow-sm hover:scale-105 transition-transform duration-200"
            loading="lazy"
          />
        </div>
      );

    case 'cylinder-red':
    case 'cylinder':
    case 'cylinder-purple':
      return (
        <div
          className={`relative flex items-center justify-center select-none ${className}`}
          style={isFull ? { width: '100%', height: '100%' } : { width: size * 0.75, height: size }}
        >
          <img
            src={cylinderRedImg}
            alt="LPG Cylinder"
            className="w-full h-full max-h-full max-w-full object-contain filter drop-shadow-sm hover:scale-105 transition-transform mix-blend-multiply"
            loading="lazy"
          />
        </div>
      );

    case 'cylinder-mini':
      return (
        <div
          className={`relative flex items-center justify-center select-none ${className}`}
          style={baseContainerStyle}
        >
          <img
            src={miniCylinderImg}
            alt="5 kg Mini LPG Cylinder"
            className="w-full h-full max-h-full max-w-full object-contain rounded-lg filter drop-shadow-sm hover:scale-105 transition-transform mix-blend-multiply"
            loading="lazy"
          />
        </div>
      );

    case 'burner':
      return (
        <div
          className={`relative flex items-center justify-center select-none ${className}`}
          style={{ width: size, height: size * 0.75 }}
        >
          <svg viewBox="0 0 120 90" className="w-full h-full drop-shadow-md">
            <ellipse cx="60" cy="50" rx="48" ry="24" fill="#b45309" />
            <ellipse cx="60" cy="46" rx="46" ry="22" fill="#f59e0b" />
            <ellipse cx="60" cy="42" rx="42" ry="20" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
            <ellipse cx="60" cy="42" rx="22" ry="11" fill="#78350f" />
            <ellipse cx="60" cy="40" rx="20" ry="10" fill="#451a03" />
            {[...Array(14)].map((_, i) => {
              const angle = (i * 360) / 14;
              const rad = (angle * Math.PI) / 180;
              const x = 60 + 32 * Math.cos(rad);
              const y = 42 + 15 * Math.sin(rad);
              return <circle key={i} cx={x} cy={y} r="1.8" fill="#78350f" />;
            })}
          </svg>
        </div>
      );

    case 'hose':
      return (
        <div
          className={`relative flex items-center justify-center select-none ${className}`}
          style={{ width: size, height: size * 0.8 }}
        >
          <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-md">
            <circle cx="60" cy="50" r="34" fill="none" stroke="#1e293b" strokeWidth="12" />
            <circle cx="60" cy="50" r="34" fill="none" stroke="#091220" strokeWidth="2" strokeDasharray="4 3" />
            <rect x="20" y="44" width="12" height="12" rx="2" fill="#fbbf24" stroke="#b45309" strokeWidth="1.5" />
            <rect x="88" y="44" width="12" height="12" rx="2" fill="#fbbf24" stroke="#b45309" strokeWidth="1.5" />
          </svg>
        </div>
      );

    case 'combo-1':
      return (
        <div className="flex items-center justify-center space-x-1">
          <ProductVisual type="regulator-smart" size={42} />
          <span className="text-white font-bold text-xs">+</span>
          <ProductVisual type="hose" size={38} />
        </div>
      );

    case 'combo-2':
      return (
        <div className="flex items-center justify-center space-x-1">
          <ProductVisual type="burner" size={42} />
          <span className="text-white font-bold text-xs">+</span>
          <ProductVisual type="detector" size={38} />
        </div>
      );

    case 'combo-3':
      return (
        <div className="flex flex-col items-center justify-center">
          <div className="flex items-center space-x-1">
            <ProductVisual type="regulator-smart" size={38} />
            <span className="text-white font-bold text-[10px]">+</span>
            <ProductVisual type="hose" size={34} />
          </div>
          <div className="flex items-center space-x-1 -mt-1">
            <span className="text-white font-bold text-[10px]">+</span>
            <ProductVisual type="burner" size={36} />
          </div>
        </div>
      );

    case 'combo-4':
      return (
        <div className="flex flex-col items-center justify-center">
          <div className="flex items-center space-x-1">
            <ProductVisual type="detector" size={34} />
            <span className="text-white font-bold text-[10px]">+</span>
            <ProductVisual type="hose" size={34} />
          </div>
          <div className="flex items-center space-x-1 -mt-1">
            <span className="text-white font-bold text-[10px]">+</span>
            <ProductVisual type="burner" size={36} />
          </div>
        </div>
      );

    default:
      return (
        <div className="w-12 h-12 rounded-xl bg-[#F2F5FA] flex items-center justify-center text-[#091220]/70 font-bold text-xs">
          {type}
        </div>
      );
  }
};
