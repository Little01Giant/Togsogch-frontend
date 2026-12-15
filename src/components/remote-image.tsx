'use client';
import Image, { type ImageLoaderProps } from 'next/image';
import { isOptimizable } from '@/lib/images';

/** Лого: дэлгэцийн нягтралаас үл хамааран үргэлж 144px-ийн хувилбар. */
export const LOGO_PX = 144;
const logoLoader = ({ src, quality }: ImageLoaderProps) => `/_next/image?url=${encodeURIComponent(src)}&w=${LOGO_PX}&q=${quality ?? 75}`;

interface Props { logo?: boolean; src: string; alt?: string; className?: string; sizes?: string; priority?: boolean; width?: number; height?: number; fill?: boolean }

/**
 * Манай CDN-ийн зургийг Next-ээр хэмжээнд нь тохируулж (утас 480px, компьютер 720px, лого 144px) өгнө.
 * Өөр хостын зургийг (оновчлол зөвшөөрөөгүй) хэвээр нь харуулна.
 */
export function RemoteImage({ src, alt = '', className, sizes, priority, width, height, fill, logo }: Props) {
  if (!isOptimizable(src)) {
    return <img src={src} alt={alt} className={fill ? `absolute inset-0 size-full ${className ?? ''}` : className} width={width} height={height} loading={priority ? 'eager' : 'lazy'} decoding="async" />;
  }
  if (logo) return <Image src={src} alt={alt} width={LOGO_PX} height={LOGO_PX} loader={logoLoader} className={className} />;
  return fill
    ? <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={className} />
    : <Image src={src} alt={alt} width={width ?? 80} height={height ?? 80} sizes={sizes} priority={priority} className={className} />;
}
