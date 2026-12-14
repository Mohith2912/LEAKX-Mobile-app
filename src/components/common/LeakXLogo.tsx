import React, { useState } from 'react';
import leakxLogoImg from '../../assets/images/regenerated_image_1790693522307.png';
import leakxMarkImg from '../../assets/images/leakx-mark-transparent.png';

interface LeakXLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
  onDarkBackground?: boolean;
  src?: string;
  alt?: string;
}

export const LeakXLogo: React.FC<LeakXLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
  src,
  alt = 'LEAKX Logo',
}) => {
  const defaultAsset = showText ? leakxLogoImg : leakxMarkImg;
  const [fallbackSrc, setFallbackSrc] = useState<string | null>(null);

  const sizeClasses = {
    sm: showText ? 'w-12 h-12' : 'w-7 h-7',
    md: showText ? 'w-24 h-24' : 'w-16 h-16',
    lg: showText ? 'w-40 h-40' : 'w-28 h-28',
    xl: showText ? 'w-56 h-56' : 'w-32 h-32',
  };

  const handleImageError = () => {
    const svgFallback = showText ? '/assets/leakx-logo.svg' : '/assets/leakx-icon.svg';
    if (fallbackSrc !== svgFallback) {
      setFallbackSrc(svgFallback);
    }
  };

  return (
    <div className={`inline-flex flex-col items-center justify-center select-none ${className}`}>
      <img
        src={src || fallbackSrc || defaultAsset}
        alt={alt}
        onError={handleImageError}
        className={`${sizeClasses[size]} object-contain filter drop-shadow-[0_8px_22px_rgba(0,167,181,0.28)] transition-transform duration-300`}
      />
    </div>
  );
};
