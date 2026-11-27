/**
 * [INPUT]: React, lucide-react icons, laper-design/primitives (Popover, Button, Input, Tip, NavRailButton),
 *          laper-design/signature (HoneycombColorPicker), laper-design/tokens (theme accent API + laperColors),
 *          laper-design/utils (cn)
 * [OUTPUT]: ThemeAccentPicker (sidebar & rail modes), CURATED_THEME_ACCENTS, resolveThemeAccentName, ThemeAccentPickerProps
 * [POS]: apps/playground/src/components/ThemeAccentPicker.tsx — live studio theme accent switcher dogfooding laper-design primitives
 * [PROTOCOL]: Update this header on change.
 */

import { useCallback, useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import { Check, Copy, Palette, Pipette, RotateCcw } from 'lucide-react';
import {
  Button,
  Input,
  NavRailButton,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tip,
} from 'laper-design/primitives';
import { HoneycombColorPicker } from 'laper-design/signature';
import {
  DEFAULT_THEME_ACCENT_HEX,
  deriveThemeAccent,
  generateThemeAccentCss,
  isValidHexColor,
  laperColors,
  laperColorsSortedByHue,
  normalizeHexColor,
  type LaperColor,
} from 'laper-design/tokens';
import { cn } from 'laper-design/utils';

/* ═══════════════════════════════════════════════════════════════════════════
 * Curated Signature Accents & 37-Cell Perceptual Honeycomb Geometry
 * ═══════════════════════════════════════════════════════════════════════════ */

export interface CuratedThemeAccent {
  readonly id: string;
  readonly name: string;
  readonly hex: string;
}

export const CURATED_THEME_ACCENTS: readonly CuratedThemeAccent[] = [
  { id: 'racing-green', name: 'Racing Green', hex: DEFAULT_THEME_ACCENT_HEX },
  { id: 'laper-orange', name: 'Laper Orange', hex: '#f97316' },
  { id: 'cobalt', name: 'Cobalt', hex: '#1565c0' },
  { id: 'crimson', name: 'Crimson', hex: '#c62828' },
  { id: 'plum', name: 'Plum', hex: '#7b1fa2' },
  { id: 'ochre', name: 'Ochre', hex: '#bf6a00' },
  { id: 'teal', name: 'Teal', hex: '#00897b' },
  { id: 'obsidian', name: 'Obsidian', hex: '#181716' },
] as const;

const HONEYCOMB_ROW_COUNTS = [4, 5, 6, 7, 6, 5, 4] as const;

const HONEYCOMB_ROWS: readonly (readonly LaperColor[])[] = (() => {
  const rows: LaperColor[][] = [];
  let offset = 0;
  for (const count of HONEYCOMB_ROW_COUNTS) {
    rows.push(laperColorsSortedByHue.slice(offset, offset + count));
    offset += count;
  }
  return rows;
})();

export function resolveThemeAccentName(hex: string): string {
  const normalized = (normalizeHexColor(hex) ?? hex).toLowerCase();
  const curated = CURATED_THEME_ACCENTS.find((c) => c.hex.toLowerCase() === normalized);
  if (curated) return curated.name;
  const spectrum = laperColors.find((c) => c.hex.toLowerCase() === normalized);
  if (spectrum) return spectrum.name;
  return 'Custom';
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Live Color-Dot Icon for NavRailButton (follows live --primary automatically)
 * ═══════════════════════════════════════════════════════════════════════════ */

function ThemeAccentDotIcon({ size = 20 }: { size?: number | string }) {
  return (
    <span
      aria-hidden="true"
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <span className="flex size-[18px] items-center justify-center rounded-full ring-[1.5px] ring-current/30">
        <span className="size-3 rounded-full bg-primary shadow-2xs ring-1 ring-black/15 dark:ring-white/20" />
      </span>
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * Component Contract
 * ═══════════════════════════════════════════════════════════════════════════ */

export interface ThemeAccentPickerProps {
  /** Active theme accent hex string */
  value: string;
  /** Invoked when a valid accent hex is selected or entered */
  onChange: (hex: string) => void;
  /** Invoked to restore the default Racing Green accent */
  onReset: () => void;
  /** Sidebar inline card inside Ticket vs compact color-dot trigger in NavRail */
  variant: 'sidebar' | 'rail';
  /** Optional Popover placement side */
  popoverSide?: 'right' | 'top' | 'bottom' | 'left';
  className?: string;
}

export function ThemeAccentPicker({
  value,
  onChange,
  onReset,
  variant,
  popoverSide = 'right',
  className,
}: ThemeAccentPickerProps) {
  const activeHex = useMemo(
    () => normalizeHexColor(value) ?? DEFAULT_THEME_ACCENT_HEX,
    [value],
  );
  const isCustomized = activeHex.toLowerCase() !== DEFAULT_THEME_ACCENT_HEX.toLowerCase();
  const activeName = useMemo(() => resolveThemeAccentName(activeHex), [activeHex]);
  const palette = useMemo(() => deriveThemeAccent(activeHex), [activeHex]);

  const [open, setOpen] = useState(false);
  const [hexDraft, setHexDraft] = useState(activeHex);
  const [copiedCss, setCopiedCss] = useState(false);

  useEffect(() => {
    setHexDraft(activeHex);
  }, [activeHex]);

  const applyHex = useCallback(
    (raw: string) => {
      const candidate = raw.trim().startsWith('#') ? raw.trim() : `#${raw.trim()}`;
      if (!isValidHexColor(candidate)) return false;
      const normalized = normalizeHexColor(candidate);
      if (!normalized) return false;
      onChange(normalized);
      return true;
    },
    [onChange],
  );

  const handleHexInputChange = (nextRaw: string) => {
    setHexDraft(nextRaw);
    const trimmed = nextRaw.trim();
    const withHash = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
    // Auto-apply immediately once a full 6-digit hex is typed
    if (/^#[0-9a-fA-F]{6}$/.test(withHash) && isValidHexColor(withHash)) {
      const normalized = normalizeHexColor(withHash);
      if (normalized) onChange(normalized);
    }
  };

  const commitHexDraft = () => {
    if (!applyHex(hexDraft)) {
      setHexDraft(activeHex);
    }
  };

  const handleHexKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitHexDraft();
    } else if (e.key === 'Escape') {
      setHexDraft(activeHex);
    }
  };

  const handleCopyCss = async () => {
    const css = generateThemeAccentCss(activeHex);
    try {
      await navigator.clipboard.writeText(css);
      setCopiedCss(true);
      window.setTimeout(() => setCopiedCss(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const draftTrimmed = hexDraft.trim();
  const draftCandidate = draftTrimmed.startsWith('#') ? draftTrimmed : `#${draftTrimmed}`;
  const isDraftValid = draftTrimmed.length === 0 || isValidHexColor(draftCandidate);

  const popoverBody = (
    <PopoverContent
      side={popoverSide}
      align="end"
      sideOffset={10}
      collisionPadding={12}
      onPointerDownOutside={(e) => {
        const target = e.target as HTMLElement | null;
        if (target?.closest?.('.laper-honeycomb-cell')) {
          e.preventDefault();
        }
      }}
      onInteractOutside={(e) => {
        const target = e.target as HTMLElement | null;
        if (target?.closest?.('.laper-honeycomb-cell')) {
          e.preventDefault();
        }
      }}
      className="w-[322px] max-h-[calc(100vh-24px)] overflow-y-auto p-3.5"
    >
      <div className="space-y-3.5">
        {/* Popover Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Theme Accent Studio
            </div>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span
                className="size-2.5 shrink-0 rounded-full ring-1 ring-black/15 dark:ring-white/20"
                style={{ backgroundColor: activeHex }}
              />
              <span className="truncate text-[13px] font-semibold text-foreground">
                {activeName}
              </span>
            </div>
          </div>
          <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground ring-1 ring-hairline">
            {activeHex.toUpperCase()}
          </span>
        </div>

        {/* 8 Curated Signature Presets */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground/80">
            <span>Signature Presets</span>
            <span>8</span>
          </div>
          <div className="grid grid-cols-8 gap-1.5">
            {CURATED_THEME_ACCENTS.map((preset) => {
              const isSelected = preset.hex.toLowerCase() === activeHex.toLowerCase();
              return (
                <Tip
                  key={preset.id}
                  side="top"
                  tone="ink"
                  label={`${preset.name} · ${preset.hex.toUpperCase()}`}
                >
                  <button
                    type="button"
                    aria-label={`Set theme accent to ${preset.name}`}
                    aria-pressed={isSelected}
                    onClick={() => onChange(preset.hex)}
                    className={cn(
                      'group relative flex size-6 items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
                      isSelected
                        ? 'scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-popover'
                        : 'ring-1 ring-black/15 dark:ring-white/20',
                    )}
                    style={{ backgroundColor: preset.hex }}
                  >
                    {isSelected && (
                      <span className="size-1.5 rounded-full bg-white shadow-2xs ring-1 ring-black/20" />
                    )}
                  </button>
                </Tip>
              );
            })}
          </div>
        </div>

        {/* 37-Color Perceptual Honeycomb Spectrum + Live Floating HoneycombColorPicker */}
        <div className="space-y-2 border-t border-hairline pt-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/80">
              37-Color Honeycomb
            </span>
            <HoneycombColorPicker
              selectedColor={activeHex}
              onChange={(hex) => applyHex(hex)}
              className="scale-[0.78] origin-right"
            />
          </div>

          <div
            aria-label="37-color Laper harmonic spectrum"
            className="flex flex-col items-center justify-center rounded-xl border border-hairline bg-ticket-face py-2.5 select-none"
          >
            {HONEYCOMB_ROWS.map((row, rowIdx) => (
              <div
                key={rowIdx}
                className="flex items-center justify-center gap-1"
                style={{ marginTop: rowIdx === 0 ? 0 : -4 }}
              >
                {row.map((color) => {
                  const isSelected = color.hex.toLowerCase() === activeHex.toLowerCase();
                  return (
                    <button
                      key={color.id}
                      type="button"
                      title={`${color.name} (${color.hex})`}
                      aria-label={`Select ${color.name} ${color.hex}`}
                      aria-pressed={isSelected}
                      onClick={() => applyHex(color.hex)}
                      className={cn(
                        'relative size-[22px] cursor-pointer transition-transform duration-150 focus-visible:outline-none',
                        isSelected ? 'z-10 scale-120' : 'hover:z-10 hover:scale-115',
                      )}
                      style={{
                        clipPath:
                          'polygon(50% 0%, 93.3% 25%, 93.3% 75%, 50% 100%, 6.7% 75%, 6.7% 25%)',
                        backgroundColor: color.hex,
                      }}
                    >
                      {isSelected && (
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="size-1.5 rounded-full bg-white shadow-xs ring-1 ring-black/30" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Custom Hex Input + Native Color Swatch Picker */}
        <div className="space-y-1.5 border-t border-hairline pt-3">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground/80">
            <span>Custom Hex</span>
            {!isDraftValid && (
              <span className="text-destructive">Enter #RGB or #RRGGBB</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Tip side="top" tone="ink" label="Open native color picker">
              <label className="relative flex size-8 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-hairline-strong shadow-2xs transition-transform active:scale-95">
                <input
                  type="color"
                  value={activeHex}
                  onChange={(e) => applyHex(e.target.value)}
                  aria-label="Pick arbitrary custom accent color"
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                />
                <span
                  aria-hidden="true"
                  className="flex size-full items-center justify-center"
                  style={{ backgroundColor: activeHex }}
                >
                  <Pipette
                    size={13}
                    style={{ color: palette.light.primaryForeground }}
                    className="opacity-85 drop-shadow-2xs"
                  />
                </span>
              </label>
            </Tip>

            <Input
              value={hexDraft}
              onChange={(e) => handleHexInputChange(e.target.value)}
              onBlur={commitHexDraft}
              onKeyDown={handleHexKeyDown}
              placeholder="#1a4a35"
              aria-label="Custom theme accent hex value"
              spellCheck={false}
              autoComplete="off"
              className={cn(
                'h-8 flex-1 rounded-lg font-mono text-[12px] uppercase tracking-wider',
                !isDraftValid && '!border-destructive',
              )}
            />
          </div>
        </div>

        {/* Live Light & Dark Derived Palette Preview */}
        <div className="space-y-1.5 border-t border-hairline pt-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground/80">
            Derived Light &amp; Dark Tokens
          </div>
          <div className="grid grid-cols-2 gap-2">
            {/* Light Paper Plane Preview */}
            <div className="rounded-lg border border-[#e6e5e3] bg-[#fefdfc] p-2">
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[9px] font-semibold uppercase tracking-wider text-[#72716f]">
                  Light
                </span>
                <span className="font-mono text-[9px] text-[#72716f]">
                  {palette.light.primary.toUpperCase()}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-1.5">
                <span
                  className="inline-flex h-6 flex-1 items-center justify-center rounded-md px-2 text-[11px] font-semibold shadow-2xs"
                  style={{
                    backgroundColor: palette.light.primary,
                    color: palette.light.primaryForeground,
                  }}
                >
                  Aa · Primary
                </span>
                <span
                  aria-hidden="true"
                  className="size-6 shrink-0 rounded-md border"
                  style={{
                    backgroundColor: palette.light.accentSoft,
                    borderColor: palette.light.accentBorder,
                  }}
                />
              </div>
            </div>

            {/* Dark Obsidian Plane Preview */}
            <div className="rounded-lg border border-[#393837] bg-[#181716] p-2">
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[9px] font-semibold uppercase tracking-wider text-[#a2a19f]">
                  Dark
                </span>
                <span className="font-mono text-[9px] text-[#a2a19f]">
                  {palette.dark.primary.toUpperCase()}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-1.5">
                <span
                  className="inline-flex h-6 flex-1 items-center justify-center rounded-md px-2 text-[11px] font-semibold shadow-2xs"
                  style={{
                    backgroundColor: palette.dark.primary,
                    color: palette.dark.primaryForeground,
                  }}
                >
                  Aa · Primary
                </span>
                <span
                  aria-hidden="true"
                  className="size-6 shrink-0 rounded-md border"
                  style={{
                    backgroundColor: palette.dark.accentSoft,
                    borderColor: palette.dark.accentBorder,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions: Copy CSS Tokens + Reset */}
        <div className="flex items-center gap-2 border-t border-hairline pt-3">
          <Button
            variant="secondary"
            size="small"
            className="flex-1"
            leftIcon={copiedCss ? <Check /> : <Copy />}
            onClick={handleCopyCss}
          >
            {copiedCss ? 'Copied CSS' : 'Copy CSS Tokens'}
          </Button>
          <Button
            variant="ghost"
            size="small"
            leftIcon={<RotateCcw />}
            disabled={!isCustomized}
            onClick={() => {
              onReset();
              setHexDraft(DEFAULT_THEME_ACCENT_HEX);
            }}
          >
            Reset
          </Button>
        </div>
      </div>
    </PopoverContent>
  );

  if (variant === 'rail') {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <NavRailButton
            icon={ThemeAccentDotIcon}
            label="Theme Accent"
            hint={activeName}
            active={open || isCustomized}
            className={className}
          />
        </PopoverTrigger>
        {popoverBody}
      </Popover>
    );
  }

  // Sidebar Inline Card Mode (mounted inside Ticket sidebar)
  return (
    <div
      className={cn(
        'border-t border-hairline px-3 py-2.5',
        className,
      )}
    >
      {/* Header Row: THEME ACCENT + Active Name/Hex Pill + One-Click Reset */}
      <div className="flex items-center justify-between gap-1.5">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/75">
          THEME ACCENT
        </span>
        <div className="flex min-w-0 items-center gap-1">
          <span
            title={`${activeName} (${activeHex.toUpperCase()})`}
            className="inline-flex max-w-[112px] items-center gap-1 truncate rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground ring-1 ring-hairline"
          >
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-primary"
            />
            <span className="truncate">
              {activeName === 'Custom' ? activeHex.toUpperCase() : activeName}
            </span>
          </span>
          {isCustomized && (
            <Tip side="top" tone="ink" label="Reset to Racing Green">
              <button
                type="button"
                onClick={onReset}
                aria-label="Reset theme accent to Racing Green"
                className="inline-flex size-5 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
              >
                <RotateCcw size={11} />
              </button>
            </Tip>
          )}
        </div>
      </div>

      {/* Compact 8-Swatch Signature Rail */}
      <div className="mt-2 flex items-center justify-between gap-1">
        {CURATED_THEME_ACCENTS.map((preset) => {
          const isSelected = preset.hex.toLowerCase() === activeHex.toLowerCase();
          return (
            <Tip
              key={preset.id}
              side="top"
              tone="ink"
              label={`${preset.name} · ${preset.hex.toUpperCase()}`}
            >
              <button
                type="button"
                aria-label={`Apply ${preset.name} theme accent`}
                aria-pressed={isSelected}
                onClick={() => onChange(preset.hex)}
                className={cn(
                  'relative flex size-[20px] items-center justify-center rounded-full transition-transform hover:scale-115 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
                  isSelected
                    ? 'scale-110 ring-2 ring-foreground ring-offset-1 ring-offset-ticket-face'
                    : 'ring-1 ring-black/15 dark:ring-white/20',
                )}
                style={{ backgroundColor: preset.hex }}
              >
                {isSelected && (
                  <span className="size-1.5 rounded-full bg-white shadow-2xs ring-1 ring-black/25" />
                )}
              </button>
            </Tip>
          );
        })}
      </div>

      {/* "37 Colors" Honeycomb Popover Trigger */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label="Open 37-color honeycomb & custom hex theme picker"
            className={cn(
              'mt-2 flex w-full items-center justify-between gap-2 rounded-lg border border-hairline bg-panel px-2.5 py-1.5 text-[11px] font-medium text-foreground shadow-2xs transition-colors hover:border-hairline-strong hover:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
              open && 'border-primary/50 bg-sidebar-selected',
            )}
          >
            <span className="inline-flex items-center gap-1.5">
              <Palette size={12} className="text-primary" />
              <span>37 Colors</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
              <span>{activeHex.toUpperCase()}</span>
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full ring-1 ring-black/15 dark:ring-white/20"
                style={{ backgroundColor: activeHex }}
              />
            </span>
          </button>
        </PopoverTrigger>
        {popoverBody}
      </Popover>
    </div>
  );
}

export default ThemeAccentPicker;
