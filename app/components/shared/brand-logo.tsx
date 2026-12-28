import { cn } from '@/lib/utils';

export type BrandLogoSize = 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<BrandLogoSize, string> = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-10 w-10',
};

export interface BrandLogoProps {
  size?: BrandLogoSize;
  className?: string;
  alt?: string;
}

export function BrandLogo({ size = 'md', className, alt = 'Logo Si Wadai' }: BrandLogoProps) {
  return (
    <img
      src="/logo.svg"
      alt={alt}
      className={cn(SIZE_CLASSES[size], 'shrink-0 object-contain', className)}
    />
  );
}
