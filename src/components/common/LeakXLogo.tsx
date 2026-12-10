import React, { useState } from 'react';
import leakxLogoImg from '../../assets/images/regenerated_image_1790693522307.png';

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
  const [imgSrc, setImgSrc] = useState<string>(
    src || leakxLogoImg || (showText ? '/assets/leakx-logo.svg' : '/assets/leakx-icon.svg')
  );

  const sizeClasses = {
    sm: showText ? 'w-12 h-12' : 'w-8 h-8',
    md: showText ? 'w-24 h-24' : 'w-16 h-16',
    lg: showText ? 'w-40 h-40' : 'w-28 h-28',
    xl: showText ? 'w-60 h-60' : 'w-36 h-36',
  };

  const handleImageError = () => {
    // If imported asset fails, fallback gracefully to the public svg image file
    const fallback = showText ? '/assets/leakx-logo.svg' : '/assets/leakx-icon.svg';
    if (imgSrc !== fallback) {
      setImgSrc(fallback);
    }
  };

  return (
    <div className={`inline-flex flex-col items-center justify-center select-none ${className}`}>
      <img
        src={src || imgSrc}
        alt={alt}
        onError={handleImageError}
        className={`${sizeClasses[size]} object-contain filter drop-shadow-[0_8px_24px_rgba(0,140,160,0.3)] transition-transform duration-300`}
      />
    </div>
  );
};
