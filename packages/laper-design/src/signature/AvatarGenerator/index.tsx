/**
 * [INPUT]: React, ./avatarUtils (extractDisplayText), ./portholeGeometry (superellipse porthole math), CSS avatar tokens
 * [OUTPUT]: AvatarGenerator superellipse porthole avatar, PortholeSlot companion chip, AvatarGeneratorProps, AvatarGeneratorUserProfile, PortholeSlotProps
 * [POS]: packages/laper-design/src/signature/AvatarGenerator/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import React, { useEffect, useId, useMemo, useReducer, type ReactNode } from 'react';
import { extractDisplayText } from './avatarUtils';
import { PORTHOLE, gradientLine, insetRect, portholeBox, portholePath, type Box, type Rect } from './portholeGeometry';

const settledImages = new Map<string, boolean>();

function useDecodedImage(url: string): 'none' | 'loading' | 'loaded' | 'broken' {
  const [, bump] = useReducer((x: number) => x + 1, 0);

  useEffect(() => {
    if (!url || settledImages.has(url) || typeof Image === 'undefined') return;
    let live = true;
    const img = new Image();
    const done = (ok: boolean) => {
      if (settledImages.size > 512) settledImages.clear();
      settledImages.set(url, ok);
      if (live) bump();
    };
    img.decoding = 'async';
    img.src = url;
    img.decode().then(
      () => done(true),
      () => done(img.complete && img.naturalWidth > 0),
    );
    return () => {
      live = false;
    };
  }, [url]);

  if (!url) return 'none';
  const ok = settledImages.get(url);
  return ok === undefined ? 'loading' : ok ? 'loaded' : 'broken';
}

const cssVar = (token: string) => `var(--${token})`;
const refUrl = (id: string) => `url(#${id})`;

const gradStop = (offset: number, token: string, opacity = 1) => (
  <stop
    key={`${offset}-${token}-${opacity}`}
    offset={offset}
    style={{ stopColor: cssVar(token) }}
    stopOpacity={opacity}
  />
);

function ShapeDefs({ id, d, box }: { id: string; d: string; box: Box }) {
  const region = { x: -box.width, y: -box.height, width: box.width * 3, height: box.height * 3 };
  return (
    <>
      <path id={id} d={d} />
      <clipPath id={`${id}-in`}>
        <use href={`#${id}`} />
      </clipPath>
      <mask id={`${id}-out`} maskUnits="userSpaceOnUse" {...region}>
        <rect {...region} fill="white" />
        <use href={`#${id}`} fill="black" />
      </mask>
    </>
  );
}

function InnerShadow({
  shape,
  filter,
  bounds,
  dy,
  blur,
  token,
  opacity,
}: {
  shape: string;
  filter: string;
  bounds: Rect;
  dy: number;
  blur: number;
  token: string;
  opacity: number;
}) {
  const r = insetRect(bounds, -(blur + Math.abs(dy)) * 2);
  return (
    <g clipPath={refUrl(`${shape}-in`)}>
      <filter id={filter} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation={blur / 2} />
      </filter>
      <g filter={refUrl(filter)} transform={`translate(0 ${dy})`}>
        <rect {...r} mask={refUrl(`${shape}-out`)} style={{ fill: cssVar(token) }} fillOpacity={opacity} />
      </g>
    </g>
  );
}

function PortholeRim({ id, rect }: { id: string; rect: Rect }) {
  const k = PORTHOLE.light * PORTHOLE.personLight;
  const w = rect.width;
  const vp = `${id}-vp`;
  return (
    <>
      <linearGradient id={`${id}-frame`} gradientUnits="userSpaceOnUse" {...gradientLine(PORTHOLE.frameAngle, rect)}>
        {gradStop(0, 'avatar-porthole-lit', k)}
        {gradStop(0.48, 'avatar-porthole-shade', k)}
        {gradStop(0.78, 'avatar-porthole-lit', k)}
        {gradStop(1, 'avatar-porthole-shade', k)}
      </linearGradient>
      <rect {...rect} fill={refUrl(`${id}-frame`)} mask={refUrl(`${vp}-out`)} />
      <InnerShadow
        shape={vp}
        filter={`${id}-vs`}
        bounds={rect}
        dy={w * PORTHOLE.shadowY}
        blur={w * PORTHOLE.shadowBlur}
        token="avatar-porthole-shadow"
        opacity={k}
      />
      <g clipPath={refUrl(`${vp}-in`)} fill="none">
        <use
          href={`#${vp}`}
          strokeWidth={PORTHOLE.hairline * 2}
          style={{ stroke: cssVar('avatar-hairline') }}
          strokeOpacity={k}
        />
      </g>
    </>
  );
}

function PortholeEdge({ id, rect }: { id: string; rect: Rect }) {
  const mx = rect.x + rect.width / 2;
  return (
    <>
      <linearGradient id={`${id}-bevel`} gradientUnits="userSpaceOnUse" x1={mx} y1={rect.y} x2={mx} y2={rect.y + rect.height}>
        {gradStop(0, 'avatar-bevel-top')}
        {gradStop(0.5, 'avatar-bevel-top', 0)}
        {gradStop(0.5, 'avatar-bevel-bottom', 0)}
        {gradStop(1, 'avatar-bevel-bottom')}
      </linearGradient>
      <use
        href={`#${id}-o`}
        fill="none"
        stroke={refUrl(`${id}-bevel`)}
        strokeWidth={(PORTHOLE.hairline + PORTHOLE.bevel) * 2}
      />
      <use
        href={`#${id}-o`}
        fill="none"
        strokeWidth={PORTHOLE.hairline * 2}
        style={{ stroke: cssVar('avatar-hairline') }}
      />
    </>
  );
}

function VacantPorthole({ box, className, onClick }: { box: Box; className?: string; onClick?: () => void }) {
  const rect: Rect = { x: 0, y: 0, width: box.width, height: box.height };
  const strokeInset = insetRect(rect, 0.75);
  const d = portholePath(strokeInset);
  const iconSize = box.width * 0.52;
  return (
    <span
      onClick={onClick}
      className={`relative inline-flex shrink-0 align-middle ${onClick ? 'cursor-pointer' : ''} ${className ?? ''}`}
      style={{ width: box.width, height: box.height }}
      aria-hidden={!onClick}
    >
      <svg
        width={box.width}
        height={box.height}
        viewBox={`0 0 ${box.width} ${box.height}`}
        className="block select-none"
        aria-hidden="true"
      >
        <path
          d={d}
          style={{
            fill: 'color-mix(in srgb, var(--muted) 70%, transparent)',
            stroke: 'var(--border)',
          }}
          strokeWidth={1.2}
          strokeDasharray="3 2.5"
        />
        <g
          transform={`translate(${(box.width - iconSize) / 2} ${(box.height - iconSize) / 2}) scale(${iconSize / 24})`}
          style={{ fill: 'var(--muted-foreground)' }}
          fillOpacity={0.65}
        >
          <circle cx="12" cy="8.5" r="3.6" />
          <path d="M5.4 19.2c.6-3.3 3.2-5.2 6.6-5.2s6 1.9 6.6 5.2c.1.5-.3.8-.8.8H6.2c-.5 0-.9-.3-.8-.8Z" />
        </g>
      </svg>
    </span>
  );
}

export interface PortholeSlotProps {
  size?: number;
  dashed?: boolean;
  ring?: boolean;
  ringColor?: string;
  className?: string;
  children?: ReactNode;
}

export const PortholeSlot = React.memo(function PortholeSlot({
  size = 32,
  dashed = false,
  ring = false,
  ringColor = 'var(--background)',
  className = '',
  children,
}: PortholeSlotProps) {
  const box = portholeBox(size);
  const pad = ring ? 2 : 0;
  const rect: Rect = { x: 0, y: 0, width: box.width, height: box.height };
  const outerD = portholePath(rect);
  const strokeD = dashed ? portholePath(insetRect(rect, 1)) : outerD;

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center align-middle select-none ${className}`}
      style={{ width: box.width, height: box.height }}
    >
      <svg
        width={box.width + pad * 2}
        height={box.height + pad * 2}
        viewBox={`${-pad} ${-pad} ${box.width + pad * 2} ${box.height + pad * 2}`}
        className="pointer-events-none absolute block"
        style={{ left: -pad, top: -pad }}
        aria-hidden="true"
      >
        {ring && (
          <path
            d={outerD}
            fill="none"
            style={{ stroke: ringColor }}
            strokeWidth={pad * 2}
          />
        )}
        {dashed ? (
          <path
            d={strokeD}
            fill="transparent"
            style={{ stroke: 'currentColor' }}
            strokeOpacity={0.35}
            strokeWidth={1.5}
            strokeDasharray="3.2 2.4"
          />
        ) : (
          <>
            <path d={outerD} style={{ fill: 'var(--muted)' }} />
            <path
              d={portholePath(insetRect(rect, 0.5))}
              fill="none"
              style={{ stroke: 'var(--avatar-hairline)' }}
              strokeWidth={1}
            />
          </>
        )}
      </svg>
      <span className="relative z-10 flex items-center justify-center">{children}</span>
    </span>
  );
});

export interface AvatarGeneratorUserProfile {
  id?: string;
  nickname?: string;
  email?: string;
  avatar_url?: string;
}

export interface AvatarGeneratorProps {
  userProfile?: AvatarGeneratorUserProfile;
  /** Direct image URL (takes precedence over userProfile.avatar_url) */
  src?: string;
  /** Optional custom resolver used when path is provided */
  resolveUrl?: (path: string, options?: { width?: number }) => string;
  /** Relative asset path resolved via resolveUrl (or used verbatim when resolveUrl is omitted) */
  path?: string;
  resizeWidth?: number;
  nickname?: string;
  email?: string;
  alt?: string;
  size?: number;
  responsive?: boolean;
  className?: string;
  onClick?: () => void;
  vacant?: boolean;
  loading?: boolean;
  ring?: boolean;
  ringColor?: string;
  presence?: 'online' | 'local' | 'abandoned';
}

const AvatarGeneratorBase = ({
  userProfile,
  src,
  resolveUrl,
  path,
  resizeWidth,
  nickname,
  email,
  alt,
  size = 40,
  responsive = false,
  className = '',
  onClick,
  vacant = false,
  loading = false,
  ring = false,
  ringColor = 'var(--background)',
  presence,
}: AvatarGeneratorProps) => {
  const reactId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = `av${reactId}`;

  const finalNickname = userProfile?.nickname || nickname;
  const finalEmail = userProfile?.email || email;
  const resolvedUrl = useMemo(() => {
    if (vacant || loading) return '';
    if (src) return src.trim();
    if (path) {
      return resolveUrl
        ? resolveUrl(path, resizeWidth ? { width: resizeWidth } : undefined)
        : path.trim();
    }
    return (userProfile?.avatar_url || '').trim();
  }, [vacant, loading, src, path, resolveUrl, resizeWidth, userProfile?.avatar_url]);

  const fetched = useDecodedImage(resolvedUrl);
  const imageState = loading ? 'loading' : fetched;

  const box = useMemo(() => portholeBox(size), [size]);
  const smallBox = useMemo(() => (responsive ? portholeBox(Math.max(size - 4, 24)) : box), [responsive, size, box]);

  const rect: Rect = useMemo(() => ({ x: 0, y: 0, width: box.width, height: box.height }), [box.width, box.height]);
  const viewport: Rect = useMemo(() => insetRect(rect, box.width * PORTHOLE.personFrame), [rect, box.width]);
  const outerD = useMemo(() => portholePath(rect), [rect]);
  const viewportD = useMemo(() => portholePath(viewport), [viewport]);

  const displayText = useMemo(
    () => extractDisplayText(finalNickname, finalEmail),
    [finalNickname, finalEmail],
  );

  if (vacant) {
    return <VacantPorthole box={box} className={className} onClick={onClick} />;
  }

  const pad = ring ? 2 : 0;
  const hasPresenceDot = presence === 'online' || presence === 'local' || presence === 'abandoned';
  const dotSize = Math.max(7, Math.round(size * 0.24));
  const dotColorClass =
    presence === 'abandoned'
      ? 'bg-destructive'
      : presence === 'local'
        ? 'bg-warning'
        : 'bg-tech-green';

  const textFontSize = displayText.length > 1 ? +(box.width * 0.35).toFixed(1) : +(box.width * 0.42).toFixed(1);

  const containerStyle: React.CSSProperties = responsive
    ? ({
        '--av-w-sm': `${smallBox.width}px`,
        '--av-h-sm': `${smallBox.height}px`,
        '--av-w-lg': `${box.width}px`,
        '--av-h-lg': `${box.height}px`,
        cursor: onClick ? 'pointer' : undefined,
      } as React.CSSProperties)
    : {
        width: box.width,
        height: box.height,
        cursor: onClick ? 'pointer' : undefined,
      };

  const responsiveSizeClass = responsive
    ? 'w-[var(--av-w-sm)] h-[var(--av-h-sm)] xl:w-[var(--av-w-lg)] xl:h-[var(--av-h-lg)]'
    : '';

  const label = alt || finalNickname || finalEmail || 'User';

  return (
    <span
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      aria-label={onClick ? label : undefined}
      className={`relative inline-flex shrink-0 align-middle select-none ${responsiveSizeClass} ${className}`}
      style={containerStyle}
    >
      <svg
        width={box.width + pad * 2}
        height={box.height + pad * 2}
        viewBox={`${-pad} ${-pad} ${box.width + pad * 2} ${box.height + pad * 2}`}
        aria-hidden="true"
        className="block size-full overflow-visible"
        style={
          pad > 0
            ? { position: 'absolute', left: -pad, top: -pad, width: box.width + pad * 2, height: box.height + pad * 2 }
            : undefined
        }
      >
        <defs>
          <ShapeDefs id={`${id}-o`} d={outerD} box={box} />
          <ShapeDefs id={`${id}-vp`} d={viewportD} box={box} />
          {imageState === 'loading' && (
            <linearGradient id={`${id}-sweep`}>
              {gradStop(0, 'foreground', 0)}
              {gradStop(0.5, 'foreground', 0.08)}
              {gradStop(1, 'foreground', 0)}
            </linearGradient>
          )}
        </defs>

        {ring && (
          <use
            href={`#${id}-o`}
            fill="none"
            style={{ stroke: ringColor }}
            strokeWidth={pad * 2}
          />
        )}

        <g clipPath={refUrl(`${id}-o-in`)}>
          {imageState === 'loaded' ? (
            <>
              <rect {...rect} style={{ fill: cssVar('card') }} />
              <image href={resolvedUrl} {...rect} preserveAspectRatio="xMidYMid slice" />
            </>
          ) : (
            <rect {...rect} style={{ fill: cssVar('muted') }} />
          )}

          {imageState === 'loading' && (
            <rect {...rect} fill={refUrl(`${id}-sweep`)} className="laper-avatar-sweep" />
          )}

          {(imageState === 'none' || imageState === 'broken') && (
            <text
              x={box.width / 2}
              y={box.height / 2}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={textFontSize}
              style={{
                fill: cssVar('muted-foreground'),
                fontWeight: 500,
                fontFamily: 'var(--font-sans)',
              }}
            >
              {displayText}
            </text>
          )}

          <PortholeRim id={id} rect={rect} />
          <PortholeEdge id={id} rect={rect} />
        </g>
      </svg>

      {hasPresenceDot && (
        <span
          aria-hidden
          className={`absolute -right-0.5 -bottom-0.5 rounded-full ring-2 ring-background ${dotColorClass}`}
          style={{ width: dotSize, height: dotSize }}
        />
      )}
    </span>
  );
};

const arePropsEqual = (prev: AvatarGeneratorProps, next: AvatarGeneratorProps) => {
  if (
    prev.size !== next.size ||
    prev.responsive !== next.responsive ||
    prev.className !== next.className ||
    prev.onClick !== next.onClick ||
    prev.presence !== next.presence ||
    prev.src !== next.src ||
    prev.path !== next.path ||
    prev.resolveUrl !== next.resolveUrl ||
    prev.resizeWidth !== next.resizeWidth ||
    prev.alt !== next.alt ||
    prev.vacant !== next.vacant ||
    prev.loading !== next.loading ||
    prev.ring !== next.ring ||
    prev.ringColor !== next.ringColor
  ) {
    return false;
  }

  return (
    (prev.userProfile?.nickname || prev.nickname) === (next.userProfile?.nickname || next.nickname) &&
    (prev.userProfile?.email || prev.email) === (next.userProfile?.email || next.email) &&
    prev.userProfile?.id === next.userProfile?.id &&
    prev.userProfile?.avatar_url === next.userProfile?.avatar_url
  );
};

export const AvatarGenerator = React.memo(AvatarGeneratorBase, arePropsEqual);
AvatarGenerator.displayName = 'AvatarGenerator';

export default AvatarGenerator;
