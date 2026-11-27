import { useMemo, useState } from 'react';
import { Check, Copy, Plus, RotateCcw, Sparkles } from 'lucide-react';
import {
  LAPER_ORANGE,
  getColorByStringSeed,
  getSmartColor,
  laperColors,
  laperColorsSortedByHue,
  type LaperColor,
} from 'laper-design/tokens';
import { cn } from 'laper-design/utils';
import { DemoFrame } from '../components/DemoFrame';

// Authentic 37-cell honeycomb geometry: 4 + 5 + 6 + 7 + 6 + 5 + 4 = 37
const HONEYCOMB_ROWS = [4, 5, 6, 7, 6, 5, 4] as const;

const HONEYCOMB_CODE = `import {
  laperColorsSortedByHue,
  getSmartColor,
  getColorByStringSeed,
} from "laper-design/tokens";

const next = getSmartColor(usedHexes, lastHex);
const stable = getColorByStringSeed("Character: Elena");`;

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

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1400);
    } catch {
      // Ignore clipboard failures
    }
  };

  const pickNextSmart = () => {
    const used = smartTrail.map((c) => c.hex);
    const last = smartTrail[smartTrail.length - 1]?.hex ?? null;
    const next = getSmartColor(used, last);
    setSmartTrail((prev) => [...prev.slice(-11), next]);
  };

  return (
    <div className="space-y-6">
      <DemoFrame
        title="37-Color Perceptual Honeycomb"
        description="Anchored on Racing Green (H=153°). Click any hexagon to inspect HSL metrics and copy its hex value."
        badge="laperColorsSortedByHue"
        code={HONEYCOMB_CODE}
      >
        <div className="grid gap-6 lg:grid-cols-[1fr_280px] lg:items-center">
          {/* Honeycomb Grid */}
          <div className="flex flex-col items-center justify-center py-2 select-none">
            {honeycombRows.map((row, rIdx) => (
              <div
                key={rIdx}
                className="flex items-center justify-center gap-1"
                style={{ marginTop: rIdx === 0 ? 0 : -7 }}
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
                        'laper-honeycomb-cell relative size-10 transition-transform duration-150 focus:outline-none',
                        isActive ? 'z-10 scale-115' : 'hover:z-10 hover:scale-110',
                      )}
                      style={{
                        clipPath:
                          'polygon(50% 0%, 93.3% 25%, 93.3% 75%, 50% 100%, 6.7% 75%, 6.7% 25%)',
                        backgroundColor: color.hex,
                        boxShadow: isActive ? 'inset 0 0 0 2px #fefdfc' : undefined,
                      }}
                    >
                      {isActive && (
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="size-2 rounded-full bg-white shadow-sm" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Active Inspector */}
          <div className="rounded-xl border border-hairline bg-ticket-face p-4">
            <div
              className="h-20 w-full rounded-lg border border-black/10 shadow-inset"
              style={{ backgroundColor: selected.hex }}
            />
            <div className="mt-3 flex items-center justify-between gap-2">
              <div>
                <div className="text-base font-semibold text-foreground">{selected.name}</div>
                <div className="font-mono text-xs text-muted-foreground">{selected.id}</div>
              </div>
              <button
                type="button"
                onClick={() => copyHex(selected.hex)}
                className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-panel px-2.5 py-1 font-mono text-xs text-foreground transition-colors hover:bg-hover"
              >
                {copiedHex === selected.hex ? (
                  <Check className="size-3 text-primary" />
                ) : (
                  <Copy className="size-3 text-muted-foreground" />
                )}
                {selected.hex}
              </button>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-hairline pt-3 text-center">
              <div className="rounded-md bg-panel p-1.5 ring-1 ring-hairline">
                <div className="text-xs text-muted-foreground">Hue</div>
                <div className="font-number text-sm font-semibold">{selected.hsl.h}°</div>
              </div>
              <div className="rounded-md bg-panel p-1.5 ring-1 ring-hairline">
                <div className="text-xs text-muted-foreground">Sat</div>
                <div className="font-number text-sm font-semibold">{selected.hsl.s}%</div>
              </div>
              <div className="rounded-md bg-panel p-1.5 ring-1 ring-hairline">
                <div className="text-xs text-muted-foreground">Light</div>
                <div className="font-number text-sm font-semibold">{selected.hsl.l}%</div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-md bg-muted px-2.5 py-1.5 text-xs">
              <span className="text-muted-foreground">Brand Accent (LAPER_ORANGE)</span>
              <span className="inline-flex items-center gap-1.5 font-mono font-medium text-foreground">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: LAPER_ORANGE }}
                />
                {LAPER_ORANGE}
              </span>
            </div>
          </div>
        </div>
      </DemoFrame>

      {/* Smart Distance & Deterministic Seeding */}
      <div className="grid gap-4 lg:grid-cols-2">
        <DemoFrame
          title="Smart Contrast Picker"
          description="Prefers unused swatches while maximizing RGB Euclidean distance from the previous swatch."
          badge="getSmartColor()"
          actions={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={pickNextSmart}
                className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                <Plus className="size-3.5" />
                Pick Next
              </button>
              <button
                type="button"
                onClick={() => setSmartTrail([laperColors[0]!])}
                aria-label="Reset smart trail"
                className="inline-flex items-center rounded-lg border border-hairline bg-panel p-1 text-muted-foreground hover:bg-hover hover:text-foreground"
              >
                <RotateCcw className="size-3.5" />
              </button>
            </div>
          }
        >
          <div className="flex flex-wrap gap-2">
            {smartTrail.map((c, idx) => (
              <span
                key={`${c.id}-${idx}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-panel py-1 pl-1.5 pr-2.5 text-xs font-medium text-foreground"
              >
                <span
                  className="size-3.5 rounded-full ring-1 ring-black/10"
                  style={{ backgroundColor: c.hex }}
                />
                <span>{c.name}</span>
                <span className="font-mono text-muted-foreground">#{idx + 1}</span>
              </span>
            ))}
          </div>
        </DemoFrame>

        <DemoFrame
          title="Deterministic FNV-1a Seeding"
          description="Same entity name always hashes to the exact same color across sessions and collaborators."
          badge="getColorByStringSeed()"
        >
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={seedInput}
              onChange={(e) => setSeedInput(e.target.value)}
              placeholder="Type any character, location, or tag..."
              className="glow-input w-full rounded-lg border border-border bg-input px-3 py-2 text-base text-foreground placeholder:text-muted-foreground"
            />
            <div className="flex shrink-0 items-center gap-2 rounded-lg border border-hairline bg-ticket-face px-3 py-2">
              <span
                className="flex size-5 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: seededHex }}
              >
                {Array.from(seedInput.trim() || 'L')[0]}
              </span>
              <span className="font-mono text-xs text-foreground">{seededHex}</span>
              <Sparkles className="size-3.5 text-primary" />
            </div>
          </div>
        </DemoFrame>
      </div>

      {/* Complete 37-swatch catalog */}
      <DemoFrame
        title="Full 37-Color Catalog"
        description="Click any swatch to copy its hex token."
        badge="laperColors"
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          {laperColors.map((color) => (
            <button
              key={color.id}
              type="button"
              onClick={() => {
                setSelected(color);
                copyHex(color.hex);
              }}
              className="group flex items-center gap-2.5 rounded-lg border border-hairline bg-panel p-2 text-left transition-colors hover:border-hairline-strong hover:bg-hover"
            >
              <span
                className="size-7 shrink-0 rounded-md ring-1 ring-black/10"
                style={{ backgroundColor: color.hex }}
              />
              <div className="min-w-0">
                <div className="truncate text-xs font-medium text-foreground">{color.name}</div>
                <div className="font-mono text-xs text-muted-foreground">
                  {copiedHex === color.hex ? 'Copied!' : color.hex}
                </div>
              </div>
            </button>
          ))}
        </div>
      </DemoFrame>
    </div>
  );
}
