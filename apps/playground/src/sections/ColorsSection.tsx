import { useMemo, useState } from 'react';
import { Check, Copy, Plus, RotateCcw } from 'lucide-react';
import { Button } from 'laper-design/primitives';
import {
  AvatarGenerator,
  EntityChip,
  HoneycombColorPicker,
  Keycap,
  ValuePill,
} from 'laper-design/signature';
import {
  LAPER_ORANGE,
  getColorByStringSeed,
  getNearestColor,
  getSmartColor,
  hashStringToColorIndex,
  laperColors,
  laperColorsSortedByHue,
  type LaperColor,
} from 'laper-design/tokens';
import { cn } from 'laper-design/utils';
import { SectionHeader, Specimen } from '../components/Specimen';

// Authentic 37-cell honeycomb rows: 4 + 5 + 6 + 7 + 6 + 5 + 4 = 37
const HONEYCOMB_ROWS = [4, 5, 6, 7, 6, 5, 4] as const;

const ENTITY_PRESETS = [
  'Director: Akira Kurosawa',
  'Elena Vance',
  'EXT. HARBOR PIER — DAWN',
  'ARRI Alexa 35',
] as const;

const HONEYCOMB_CODE = `import { HoneycombColorPicker } from "laper-design/signature";
import { laperColorsSortedByHue, getSmartColor, getColorByStringSeed } from "laper-design/tokens";

export function SwatchField({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  return <HoneycombColorPicker selectedColor={value} onChange={onChange} />;
}`;

const SMART_CODE = `import { getSmartColor } from "laper-design/tokens";

// Prefers unused swatches while maximizing RGB Euclidean distance from the previous swatch
const nextColor = getSmartColor(usedHexes, lastHex);`;

const SEED_CODE = `import { getColorByStringSeed } from "laper-design/tokens";
import { EntityChip, Keycap, AvatarGenerator } from "laper-design/signature";

const hex = getColorByStringSeed("Elena Vance");
<EntityChip name="Elena Vance" />
<Keycap color={hex}>ELENA</Keycap>`;

// WCAG 2.1 relative luminance & contrast ratio helpers
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return [r, g, b];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const srgb = v / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function rgbDistance(hexA: string, hexB: string): number {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  return Math.round(Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2));
}

function wcagGrade(ratio: number): { label: string; tone: 'success' | 'primary' | 'warning' | 'danger' } {
  if (ratio >= 7) return { label: 'AAA', tone: 'success' };
  if (ratio >= 4.5) return { label: 'AA', tone: 'primary' };
  if (ratio >= 3) return { label: 'AA Large', tone: 'warning' };
  return { label: 'Low', tone: 'danger' };
}

export function ColorsSection() {
  const [selected, setSelected] = useState<LaperColor>(laperColors[0]!);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [seedInput, setSeedInput] = useState('Director: Akira Kurosawa');
  const [smartTrail, setSmartTrail] = useState<LaperColor[]>([laperColors[0]!]);

  const honeycombRows = useMemo(() => {
    const rows: LaperColor[][] = [];
    let offset = 0;
    for (const count of HONEYCOMB_ROWS) {
      rows.push(laperColorsSortedByHue.slice(offset, offset + count));
      offset += count;
    }
    return rows;
  }, []);

  const seededHex = useMemo(() => getColorByStringSeed(seedInput), [seedInput]);
  const seededIndex = useMemo(() => hashStringToColorIndex(seedInput), [seedInput]);
  const seededMeta = laperColors[seededIndex] ?? laperColors[0]!;

  const contrastBenchmarks = useMemo(() => {
    const targets = [
      { label: 'Light --background', hex: '#fefdfc' },
      { label: 'Light --window', hex: '#f1f0ee' },
      { label: 'Dark --background', hex: '#181716' },
      { label: 'Dark --window', hex: '#0a0a09' },
    ];
    return targets.map((t) => {
      const ratio = contrastRatio(selected.hex, t.hex);
      return { ...t, ratio, grade: wcagGrade(ratio) };
    });
  }, [selected.hex]);

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1400);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handlePickerChange = (hex: string) => {
    const found = getNearestColor(hex);
    if (found) setSelected(found);
  };

  const pickNextSmart = () => {
    const used = smartTrail.map((c) => c.hex);
    const last = smartTrail[smartTrail.length - 1]?.hex ?? null;
    const next = getSmartColor(used, last);
    setSmartTrail((prev) => [...prev.slice(-11), next]);
  };

  const seedTag = (seedInput.trim().split(/[\s:]+/)[0] || 'LAPER').toUpperCase().slice(0, 10);

  return (
    <div className="space-y-12">
      <SectionHeader
        eyebrow="02 · FOUNDATION"
        title="Color Spectrum & Contrast Science"
        description="37 perceptually balanced hues anchored on Racing Green (H = 153°), pre-ordered for radial honeycomb geometry, paired with live WCAG 2.1 contrast auditing and deterministic FNV-1a entity hashing."
        importPath="laper-design/tokens"
        stats={[
          { value: String(laperColors.length), label: 'harmonic swatches' },
          { value: '153°', label: 'Racing Green anchor' },
          { value: '9.96:1', label: 'primary light contrast' },
        ]}
      />

      {/* 01 · Live HoneycombColorPicker + 37-Cell Perceptual Grid + WCAG Calculator */}
      <Specimen
        id="honeycomb"
        index="01"
        title="HoneycombColorPicker & Live WCAG Inspector"
        subtitle="Open the real floating HoneycombColorPicker lens or click any hexagonal cell in the 37-color harmonic map to audit its HSL coordinates and WCAG 2.1 contrast across paper & obsidian planes."
        importPath="HoneycombColorPicker · laperColorsSortedByHue"
        surface="dot-grid"
        code={HONEYCOMB_CODE}
        controls={
          <HoneycombColorPicker
            selectedColor={selected.hex}
            onChange={handlePickerChange}
          />
        }
      >
        <div className="grid gap-8 lg:grid-cols-[1fr_340px] lg:items-center">
          {/* Interactive 37-Cell Honeycomb Spectrum */}
          <div className="flex flex-col items-center justify-center py-3 select-none">
            {honeycombRows.map((row, rIdx) => (
              <div
                key={rIdx}
                className="flex items-center justify-center gap-1.5"
                style={{ marginTop: rIdx === 0 ? 0 : -8 }}
              >
                {row.map((color) => {
                  const isActive = selected.id === color.id;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => {
                        setSelected(color);
                        copyHex(color.hex);
                      }}
                      title={`${color.name} (${color.hex})`}
                      aria-label={`Select ${color.name} ${color.hex}`}
                      className={cn(
                        'laper-honeycomb-cell relative size-11 cursor-pointer transition-transform duration-150 focus:outline-none',
                        isActive ? 'z-10 scale-115' : 'hover:z-10 hover:scale-110',
                      )}
                      style={{
                        clipPath:
                          'polygon(50% 0%, 93.3% 25%, 93.3% 75%, 50% 100%, 6.7% 75%, 6.7% 25%)',
                        backgroundColor: color.hex,
                      }}
                    >
                      {isActive && (
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="size-2.5 rounded-full bg-white shadow-sm ring-2 ring-black/25" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Active Swatch Inspector + Live WCAG 2.1 Contrast Readout */}
          <div className="rounded-xl border border-hairline bg-panel p-4 shadow-card">
            <div
              className="flex h-20 w-full items-end justify-between rounded-lg border border-black/10 p-3 shadow-inset"
              style={{ backgroundColor: selected.hex }}
            >
              <span className="rounded bg-black/45 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white backdrop-blur-xs">
                H {selected.hsl.h}° · S {selected.hsl.s}% · L {selected.hsl.l}%
              </span>
              <span className="rounded bg-white/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-black">
                {selected.hex}
              </span>
            </div>

            <div className="mt-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate text-[15px] font-semibold text-foreground">
                  {selected.name}
                </div>
                <div className="font-mono text-[11px] text-muted-foreground">{selected.id}</div>
              </div>
              <button
                type="button"
                onClick={() => copyHex(selected.hex)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-hairline bg-ticket-face px-2.5 py-1.5 font-mono text-[11px] font-medium text-foreground transition-colors hover:bg-hover"
              >
                {copiedHex === selected.hex ? (
                  <Check size={12} className="text-primary" />
                ) : (
                  <Copy size={12} className="text-muted-foreground" />
                )}
                {copiedHex === selected.hex ? 'Copied' : selected.hex}
              </button>
            </div>

            {/* WCAG Contrast Matrix */}
            <div className="mt-4 space-y-1.5 border-t border-hairline pt-3">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                WCAG 2.1 Contrast Ratios
              </div>
              {contrastBenchmarks.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-2 rounded-lg bg-ticket-face px-2.5 py-1.5 text-[12px]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="size-3.5 shrink-0 rounded-sm ring-1 ring-hairline-strong"
                      style={{ backgroundColor: row.hex }}
                    />
                    <span className="truncate text-muted-foreground">{row.label}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="font-number font-semibold text-foreground">
                      {row.ratio.toFixed(2)}:1
                    </span>
                    <ValuePill tone={row.grade.tone} className="text-[10px]">
                      {row.grade.label}
                    </ValuePill>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between rounded-lg bg-muted px-3 py-2 text-[11px]">
              <span className="text-muted-foreground">Brand Accent (LAPER_ORANGE)</span>
              <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-foreground">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: LAPER_ORANGE }}
                />
                {LAPER_ORANGE}
              </span>
            </div>
          </div>
        </div>
      </Specimen>

      {/* 02 · Smart Contrast Separation Tester */}
      <Specimen
        id="smart-color"
        index="02"
        title="Smart Contrast Separation"
        subtitle="getSmartColor(used, last) avoids already-assigned swatches while maximizing RGB Euclidean distance (ΔRGB) from the immediately preceding item so adjacent tags and timeline tracks never clash."
        importPath="getSmartColor()"
        surface="panel"
        code={SMART_CODE}
        controls={
          <div className="flex items-center gap-1.5">
            <Button
              variant="primary"
              size="small"
              leftIcon={<Plus />}
              onClick={pickNextSmart}
            >
              Pick Next Distinct
            </Button>
            <Button
              variant="secondary"
              size="small"
              leftIcon={<RotateCcw />}
              onClick={() => setSmartTrail([laperColors[0]!])}
            >
              Reset
            </Button>
          </div>
        }
      >
        <div className="flex flex-wrap gap-2.5">
          {smartTrail.map((c, idx) => {
            const prev = idx > 0 ? smartTrail[idx - 1] : null;
            const delta = prev ? rgbDistance(prev.hex, c.hex) : null;
            return (
              <div
                key={`${c.id}-${idx}`}
                className="inline-flex items-center gap-2 rounded-xl border border-hairline bg-ticket-face py-1.5 pl-2 pr-3 shadow-2xs"
              >
                <span
                  className="size-5 rounded-md ring-1 ring-black/15"
                  style={{ backgroundColor: c.hex }}
                />
                <div className="leading-tight">
                  <div className="text-[12px] font-semibold text-foreground">{c.name}</div>
                  <div className="font-mono text-[10px] text-muted-foreground">
                    #{idx + 1}
                    {delta !== null ? ` · ΔRGB ${delta}` : ' · Anchor'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Specimen>

      {/* 03 · Deterministic FNV-1a Entity Preview */}
      <Specimen
        id="fnv-seed"
        index="03"
        title="Deterministic FNV-1a Entity Seeding"
        subtitle="Type any character, scene, or prop name. The 32-bit FNV-1a hash maps identically across clients and CRDT sessions — driving EntityChip, Keycap, and AvatarGenerator in unison."
        importPath="getColorByStringSeed()"
        surface="window"
        code={SEED_CODE}
      >
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={seedInput}
              onChange={(e) => setSeedInput(e.target.value)}
              placeholder="Type any character, location, or prop..."
              className="glow-input min-w-[240px] flex-1 rounded-xl border border-border bg-input px-3.5 py-2.5 text-[14px] text-foreground placeholder:text-muted-foreground"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              {ENTITY_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSeedInput(preset)}
                  className="rounded-lg border border-hairline bg-panel px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
                >
                  {preset.split(':')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 rounded-xl border border-hairline bg-panel p-5 sm:grid-cols-3">
            <div className="space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                EntityChip
              </div>
              <div className="pt-1">
                <EntityChip name={seedInput.trim() || 'Untitled Entity'} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Keycap · 4-Surface Derivation
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Keycap color={seededHex}>{seedTag}</Keycap>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {seededMeta.name} ({seededHex})
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                AvatarGenerator · Porthole
              </div>
              <div className="flex items-center gap-3">
                <AvatarGenerator
                  nickname={seedInput.trim() || 'Laper'}
                  size={38}
                  presence="online"
                />
                <div className="font-mono text-[11px] text-muted-foreground">
                  slot #{seededIndex + 1} / {laperColors.length}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Specimen>

      {/* 04 · Full 37-Color Harmonic Catalog */}
      <Specimen
        id="color-catalog"
        index="04"
        title="Complete 37-Swatch Harmonic Catalog"
        subtitle="Click any swatch to inspect it above and copy its hex token to the clipboard."
        importPath="laperColors"
        surface="panel"
      >
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {laperColors.map((color) => {
            const isSelected = selected.id === color.id;
            return (
              <button
                key={color.id}
                type="button"
                onClick={() => {
                  setSelected(color);
                  copyHex(color.hex);
                }}
                className={cn(
                  'group flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors',
                  isSelected
                    ? 'border-primary bg-sidebar-selected'
                    : 'border-hairline bg-ticket-face hover:border-hairline-strong hover:bg-hover',
                )}
              >
                <span
                  className="size-8 shrink-0 rounded-lg ring-1 ring-black/10"
                  style={{ backgroundColor: color.hex }}
                />
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-semibold text-foreground">
                    {color.name}
                  </div>
                  <div className="font-mono text-[11px] text-muted-foreground">
                    {copiedHex === color.hex ? 'Copied!' : color.hex}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </Specimen>
    </div>
  );
}
