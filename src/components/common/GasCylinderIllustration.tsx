import React, { useState } from 'react';
import cylinderImg from '../../assets/images/regenerated_image_1790695459902.png';

interface GasCylinderProps {
  color?: 'red' | 'blue' | 'mini';
  size?: number;
  className?: string;
  smartCollar?: boolean;
  showFlowAnimation?: boolean;
  src?: string;
  alt?: string;
}

export const GasCylinderIllustration: React.FC<GasCylinderProps> = ({
  color = 'red',
  size = 140,
  className = '',
  showFlowAnimation = false,
  src,
  alt = 'LPG Gas Cylinder',
}) => {
  const fallbackSvg = color === 'blue' ? '/assets/gas-cylinder-blue.svg' : '/assets/gas-cylinder.svg';
  const initialSrc = src || cylinderImg || fallbackSvg;
  const [currentSrc, setCurrentSrc] = useState<string>(initialSrc);

  const handleError = () => {
    if (currentSrc !== fallbackSvg) {
      setCurrentSrc(fallbackSvg);
    }
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size * 1.35 }}
    >
      <img
        src={src || currentSrc}
        alt={alt}
        onError={handleError}
        className="w-full h-full object-contain filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)] transition-transform duration-300"
      />
      {showFlowAnimation && (
        <div className="absolute top-2 w-8 h-8 rounded-full border-2 border-[#0891B2]/35 animate-ping opacity-75 pointer-events-none" />
      )}
    </div>
  );
};
