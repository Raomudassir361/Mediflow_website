import React from 'react';
import {
  Activity,
  Apple,
  Baby,
  Cross,
  Droplets,
  HeartPulse,
  Pill,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';

export const CategoryIcon = ({
  name,
  className = 'w-5 h-5',
}) => {
  switch (name) {
    case 'Pill':
      return <Pill className={className} strokeWidth={1.8} />;
    case 'Sun':
      return <Sun className={className} strokeWidth={1.8} />;
    case 'Sparkles':
      return <Sparkles className={className} strokeWidth={1.8} />;
    case 'Baby':
      return <Baby className={className} strokeWidth={1.8} />;
    case 'Activity':
      return <Activity className={className} strokeWidth={1.8} />;
    case 'Droplets':
      return <Droplets className={className} strokeWidth={1.8} />;
    case 'Wind':
      return <Wind className={className} strokeWidth={1.8} />;
    case 'Cross':
      return <Cross className={className} strokeWidth={1.8} />;
    case 'HeartPulse':
      return <HeartPulse className={className} strokeWidth={1.8} />;
    case 'Apple':
      return <Apple className={className} strokeWidth={1.8} />;
    default:
      return <Pill className={className} strokeWidth={1.8} />;
  }
};
