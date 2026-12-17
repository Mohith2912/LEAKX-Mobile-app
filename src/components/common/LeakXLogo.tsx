import React, { useState } from 'react';
import leakxLogoImg from '../../assets/images/regenerated_image_1790693522307.png';
import leakxMarkImg from '../../assets/images/leakx-mark-transparent.png';
import leakxWordmarkImg from '../../assets/images/leakx-wordmark-dark.png';

interface LeakXLogoProps {
  size?: 'sm' | 'header' | 'md' | 'lg' | 'xl';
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
  onDarkBackground = false,
  src,
  alt = 'LEAKX Logo',
}) => {
  const defaultAsset = showText ? leakxLogoImg : leakxMarkImg;
  const [fallbackSrc, setFallbackSrc] = useState<string | null>(null);

  const markSizes = {
    sm: 'w-8 h-8',
    header: 'w-9 h-9',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
    xl: 'w-28 h-28',
  };

  const wordmarkWidths = {
    sm: 'w-11',
    header: 'w-14',
    md: 'w-20',
    lg: 'w-28',
    xl: 'w-32',
  };

  const sizeClasses = {
    sm: showText ? 'w-12 h-12' : 'w-8 h-8',
    header: showText ? 'w-16 h-16' : 'w-9 h-9',
    md: showText ? 'w-24 h-24' : 'w-16 h-16',
    lg: showText ? 'w-36 h-36' : 'w-24 h-24',
    xl: showText ? 'w-48 h-48' : 'w-32 h-32',
  };

  const handleImageError = () => {
    const svgFallback = showText ? '/assets/leakx-logo.svg' : '/assets/leakx-icon.svg';
    if (fallbackSrc !== svgFallback) {
      setFallbackSrc(svgFallback);
    }
  };

  // Transparent stacked mark + pure-white LEAKX wordmark for dark Obsidian headers & hero screens
  if (showText && onDarkBackground && !src) {
    return (
      <div className={`inline-flex flex-col items-center justify-center gap-1 select-none ${className}`}>
        <img
          src={leakxMarkImg}
          alt={alt}
          onError={handleImageError}
          className={`${markSizes[size]} object-contain brightness-110`}
        />
        <img
          src={leakxWordmarkImg}
          alt="LEAKX"
          className={`${wordmarkWidths[size]} h-auto object-contain`}
          style={{ filter: 'brightness(0) invert(1)' }}
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex flex-col items-center justify-center select-none ${className}`}>
      <img
        src={fallbackSrc || src || defaultAsset}
        alt={alt}
        onError={handleImageError}
        className={`${sizeClasses[size]} object-contain transition-all duration-300 ${
          onDarkBackground ? 'brightness-115' : ''
        }`}
      />
    </div>
  );
};
