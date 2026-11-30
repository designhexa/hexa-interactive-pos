import { useId } from 'react';
import { cn } from '@/lib/utils';
import type { ExperienceDescriptor, VisualState } from '../core/types';

/**
 * 2D output of the Experience Engine: a lightweight SVG illustration driven
 * by the same descriptor + visual state as the 3D stage. Used in lists, cart,
 * fly-to-cart animation and as the no-WebGL fallback. ~1 KB per instance,
 * zero network requests.
 */
export function ProductArt({
  descriptor,
  state,
  className,
  title,
}: {
  descriptor: ExperienceDescriptor;
  state?: VisualState;
  className?: string;
  title?: string;
}) {
  const s = state ?? descriptor.base;
  const id = useId().replace(/:/g, '');
  const common = { className: cn('block', className), viewBox: '0 0 120 120', role: title ? 'img' : undefined, 'aria-label': title, 'aria-hidden': title ? undefined : true };

  if (descriptor.kind === 'iced-cup') {
    const ice = Math.min(s.iceCount, 5);
    return (
      <svg {...common}>
        <defs>
          <linearGradient id={`l${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={s.topColor} />
            <stop offset={0.32 * s.topDepth} stopColor={s.topColor} />
            <stop offset={Math.min(0.92, 0.32 * s.topDepth + 0.22)} stopColor={s.baseColor} />
            <stop offset="1" stopColor={s.baseColor} />
          </linearGradient>
          <linearGradient id={`g${id}`} x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".55" />
            <stop offset=".25" stopColor="#fff" stopOpacity=".08" />
            <stop offset="1" stopColor="#fff" stopOpacity=".25" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="108" rx="26" ry="4" fill="#000" opacity=".18" />
        <path d="M78 10 72 30" stroke="#29241e" strokeWidth="5" strokeLinecap="round" />
        <path d="M36 40h48l-5 62a6 6 0 0 1-6 5.5H47a6 6 0 0 1-6-5.5z" fill={`url(#l${id})`} />
        {Array.from({ length: ice }, (_, i) => (
          <rect key={i} x={40 + ((i * 11) % 34)} y={34 + (i % 2) * 7} width="13" height="12" rx="3" fill="#f3fbfd" opacity=".85" transform={`rotate(${(i * 23) % 40 - 20} ${46 + ((i * 11) % 34)} ${40 + (i % 2) * 7})`} />
        ))}
        {s.accentVisible && (
          <path d="M42 46c2 10-1 18 1 28M76 46c-2 12 1 20-1 34M58 44c1 8 0 12 1 18" stroke={s.accentColor} strokeWidth="2.4" fill="none" strokeLinecap="round" opacity=".9" />
        )}
        <path d="M32 26h56l-6 76a8 8 0 0 1-8 7.5H46a8 8 0 0 1-8-7.5z" fill={`url(#g${id})`} stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />
      </svg>
    );
  }

  if (descriptor.kind === 'hot-mug') {
    return (
      <svg {...common}>
        <ellipse cx="60" cy="98" rx="44" ry="9" fill="#efe7da" />
        <ellipse cx="60" cy="96" rx="44" ry="8" fill="#f8f4ee" />
        <path d="M86 56c14 0 14 22-2 22" stroke="#f4eee4" strokeWidth="7" fill="none" />
        <path d="M26 46h68l-7 38a12 12 0 0 1-12 10H45a12 12 0 0 1-12-10z" fill="#f4eee4" />
        <ellipse cx="60" cy="47" rx="33" ry="8" fill={s.topColor} />
        <ellipse cx="60" cy="47" rx="33" ry="8" fill="none" stroke={s.baseColor} strokeWidth="4" />
        <path d="M60 52c-9-5-12-9-9-12 3-2 7 0 9 3 2-3 6-5 9-3 3 3 0 7-9 12z" fill={s.accentColor} />
        {s.steam && <path d="M50 30c-4-5 4-8 0-14M66 32c-4-5 4-8 0-14" stroke="#fff" strokeOpacity=".7" strokeWidth="3" fill="none" strokeLinecap="round" />}
      </svg>
    );
  }

  if (descriptor.kind === 'croissant') {
    return (
      <svg {...common}>
        <ellipse cx="60" cy="90" rx="50" ry="12" fill="#f6f1e8" />
        <path d="M14 78c4-18 18-32 46-34 28 2 42 16 46 34-8 4-16 2-22-2-8 6-16 8-24 8s-16-2-24-8c-6 4-14 6-22 2z" fill={s.topColor} />
        <path d="M38 52c4 10 4 22 0 32M60 46v38M82 52c-4 10-4 22 0 32" stroke={s.baseColor} strokeWidth="2.5" fill="none" opacity=".7" />
        <path d="M30 60c10-8 50-12 62 0" stroke="#fff" strokeOpacity=".35" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <ellipse cx="60" cy="90" rx="50" ry="12" fill="#f6f1e8" />
      <rect x="22" y="50" width="76" height="34" rx="12" fill={s.topColor} />
      <path d="M26 56h68M26 66h68" stroke={s.baseColor} strokeOpacity=".25" strokeWidth="3" />
      <rect x="16" y="60" width="10" height="8" rx="2" fill={s.baseColor} />
      <rect x="94" y="64" width="10" height="8" rx="2" fill={s.baseColor} />
      <path d="M30 54c12-4 48-4 60 0" stroke="#fff" strokeOpacity=".35" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}
