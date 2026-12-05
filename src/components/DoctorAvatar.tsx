import { useState } from 'react';
import { Stethoscope } from 'lucide-react';

interface DoctorAvatarProps {
  src?: string;
  alt: string;
  className?: string;
}

export function DoctorAvatar({ src, alt, className = 'w-16 h-16 rounded-2xl' }: DoctorAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-[#E8EDF2] to-[#AFC4D8]/60 flex items-center justify-center text-[#34465A] shrink-0`}
        aria-label={alt}
      >
        <Stethoscope className="w-6 h-6 text-[#647D96]" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover bg-[#E8EDF2] shrink-0`}
    />
  );
}
