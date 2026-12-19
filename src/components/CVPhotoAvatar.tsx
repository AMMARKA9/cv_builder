import React from 'react';
import type { CVPhotoShape } from '../types/cv';

interface CVPhotoAvatarProps {
  photoUrl: string;
  shape: CVPhotoShape;
  fullName?: string;
  onSelectPhoto?: () => void;
}

export const CVPhotoAvatar: React.FC<CVPhotoAvatarProps> = ({
  photoUrl,
  shape,
  fullName,
  onSelectPhoto,
}) => {
  if (!photoUrl) return null;

  const altText = fullName?.trim()
    ? `الصورة الشخصية لـ ${fullName.trim()}`
    : 'الصورة الشخصية';

  return (
    <button
      type="button"
      onClick={onSelectPhoto}
      aria-label="تعديل إعدادات الصورة الشخصية"
      className={`cv-photo-btn ${shape === 'square' ? 'is-square' : 'is-circle'}`}
    >
      <img
        src={photoUrl}
        alt={altText}
        referrerPolicy="no-referrer"
        className="cv-photo-img"
      />
    </button>
  );
};
