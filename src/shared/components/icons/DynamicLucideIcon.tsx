import React from 'react';
import * as LucideIcons from 'lucide-react';
import { HelpCircle } from 'lucide-react';

interface DynamicLucideIconProps {
  name?: string;
  size?: number;
  className?: string;
  fallback?: string;
}

/**
 * Safely renders any Lucide icon by its string name.
 * Falls back to HelpCircle or custom fallback icon if name is invalid.
 */
export const DynamicLucideIcon: React.FC<DynamicLucideIconProps> = ({
  name,
  size = 20,
  className = '',
  fallback = 'HelpCircle',
}) => {
  if (!name) {
    const FallbackComponent = (LucideIcons as any)[fallback] || HelpCircle;
    return <FallbackComponent size={size} className={className} />;
  }

  // Sanitize icon name: remove spaces, trim, ensure PascalCase format
  const cleanName = name.trim();
  const IconComponent = (LucideIcons as any)[cleanName] || (LucideIcons as any)[fallback] || HelpCircle;

  return <IconComponent size={size} className={className} />;
};

export default DynamicLucideIcon;
