import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Github,
  Menu,
  Moon,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Type,
  X,
} from 'lucide-react';
import { GlobalCaretLayer } from 'laper-design/caret';
import {
  GlobalTooltipLayer,
  NavRail,
  NavRailButton,
  NavRailGroup,
  NavRailSlot,
  SoftPanel,
  Tip,
  TooltipProvider,
} from 'laper-design/primitives';
import {
  CommandPalette,
  CommandPaletteTrigger,
  Ticket,
  TicketTool,
  useCommandPaletteShortcut,
  type CommandPaletteGroup,
} from 'laper-design/signature';
import {
  DEFAULT_THEME_ACCENT_HEX,
  applyThemeAccent,
  normalizeHexColor,
  resetThemeAccent,
} from 'laper-design/tokens';
import { cn } from 'laper-design/utils';
import {
  CURATED_THEME_ACCENTS,
  ThemeAccentPicker,
  resolveThemeAccentName,
} from './components/ThemeAccentPicker';
import { AiSection } from './sections/AiSection';
import { ColorsSection } from './sections/ColorsSection';
import { EffectsChartsSection } from './sections/EffectsChartsSection';
import { MotionSection } from './sections/MotionSection';
import { OverviewSection } from './sections/OverviewSection';
import { PrimitivesSection } from './sections/PrimitivesSection';
import {
  DEFAULT_SECTION_ID,
  SEARCH_INDEX,
  SECTIONS,
  SECTION_IDS,
  type SectionId,
} from './sections/registry';
import { SignatureSection } from './sections/SignatureSection';
import { SurfacesSection } from './sections/SurfacesSection';

type UiFont = 'montserrat' | 'system' | 'mono';

const FONT_CYCLE: readonly UiFont[] = ['montserrat', 'system', 'mono'];
const THEME_ACCENT_STORAGE_KEY = 'laper-design-theme-accent';
const REPO_URL = 'https://github.com/liseami/laper-design';

function parseLocationHash(): { section: SectionId; anchor?: string } {
  if (typeof window === 'undefined') return { section: DEFAULT_SECTION_ID };
  const raw = window.location.hash.replace(/^#/, '').trim();
  if (!raw) return { section: DEFAULT_SECTION_ID };
  const [secPart, anchorPart] = raw.split(':');
  if (secPart && SECTION_IDS.has(secPart as SectionId)) {
    return {
      section: secPart as SectionId,
      anchor: anchorPart || undefined,
    };
  }
  return { section: DEFAULT_SECTION_ID };
}

function EtchedBrandHeader() {
  return (
    <span className="flex items-center gap-2 select-none">
      <span
        aria-hidden="true"
        className="flex size-5 shrink-0 items-center justify-center rounded-md bg-primary text-[11px] font-bold tracking-tighter text-primary-foreground shadow-2xs"
      >
        L
      </span>
      <span className="font-mono text-[12px] font-bold tracking-[0.16em] uppercase">
        LAPER DESIGN
      </span>
    </span>
  );
}

export function App() {
  const initialRoute = useMemo(() => parseLocationHash(), []);
  const [active, setActive] = useState<SectionId>(initialRoute.section);
  const [pendingAnchor, setPendingAnchor] = useState<string | undefined>(initialRoute.anchor);
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('laper-design-theme') === 'dark';
  });
  const [caretEnabled, setCaretEnabled] = useState(true);
  const [uiFont, setUiFont] = useState<UiFont>(() => {
    if (typeof window === 'undefined') return 'montserrat';
    const stored = window.localStorage.getItem('laper-design-font') as UiFont | null;
    return stored && FONT_CYCLE.includes(stored) ? stored : 'montserrat';
  });
  const [accentHex, setAccentHex] = useState<string>(() => {
    if (typeof window === 'undefined') return DEFAULT_THEME_ACCENT_HEX;
    try {
      const stored = window.localStorage.getItem(THEME_ACCENT_STORAGE_KEY);
      return (stored && normalizeHexColor(stored)) || DEFAULT_THEME_ACCENT_HEX;
    } catch {
      return DEFAULT_THEME_ACCENT_HEX;
    }
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useCommandPaletteShortcut(setPaletteOpen);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      window.localStorage.setItem('laper-design-theme', dark ? 'dark' : 'light');
    } catch {
      // Ignore restricted storage contexts
    }
  }, [dark]);

  useEffect(() => {
    document.documentElement.dataset.uiFont = uiFont;
    try {
      window.localStorage.setItem('laper-design-font', uiFont);
    } catch {
      // Ignore restricted storage contexts
    }
  }, [uiFont]);

  useEffect(() => {
    const normalized = normalizeHexColor(accentHex) ?? DEFAULT_THEME_ACCENT_HEX;
    if (normalized.toLowerCase() === DEFAULT_THEME_ACCENT_HEX.toLowerCase()) {
      resetThemeAccent();
      try {
        window.localStorage.removeItem(THEME_ACCENT_STORAGE_KEY);
      } catch {
        // Ignore restricted storage contexts
      }
    } else {
      applyThemeAccent(normalized);
      try {
        window.localStorage.setItem(THEME_ACCENT_STORAGE_KEY, normalized);
      } catch {
        // Ignore restricted storage contexts
      }
    }
  }, [accentHex]);

  const handleAccentChange = useCallback((hex: string) => {
    const normalized = normalizeHexColor(hex);
    if (normalized) setAccentHex(normalized);
  }, []);

  const handleAccentReset = useCallback(() => {
    setAccentHex(DEFAULT_THEME_ACCENT_HEX);
  }, []);

  const navigateTo = useCallback((section: SectionId, anchor?: string) => {
    setActive(section);
    setPendingAnchor(anchor);
    setMobileNavOpen(false);
    setPaletteOpen(false);
    setPaletteQuery('');

    if (typeof window !== 'undefined') {
      const nextHash = anchor ? `#${section}:${anchor}` : `#${section}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
    }
  }, []);

  // Listen to browser back/forward hash changes
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseLocationHash();
      setActive(parsed.section);
      setPendingAnchor(parsed.anchor);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Smooth-scroll to anchor or reset scroll position on section change
  useEffect(() => {
    if (pendingAnchor) {
      const raf = requestAnimationFrame(() => {
        const target = document.getElementById(pendingAnchor);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        setPendingAnchor(undefined);
      });
      return () => cancelAnimationFrame(raf);
    }
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    return undefined;
  }, [active, pendingAnchor]);

  const cycleFont = useCallback(() => {
    setUiFont((prev) => {
      const nextIdx = (FONT_CYCLE.indexOf(prev) + 1) % FONT_CYCLE.length;
      return FONT_CYCLE[nextIdx]!;
    });
  }, []);

  const currentIdx = SECTIONS.findIndex((s) => s.id === active);
  const currentMeta = SECTIONS[currentIdx] ?? SECTIONS[0]!;
  const prevSection = currentIdx > 0 ? SECTIONS[currentIdx - 1] : null;
  const nextSection = currentIdx < SECTIONS.length - 1 ? SECTIONS[currentIdx + 1] : null;

  const groups = ['Foundation', 'Components'] as const;

  const commandGroups = useMemo<CommandPaletteGroup[]>(() => {
    const q = paletteQuery.trim().toLowerCase();
    const matches = (haystack: string) => {
      if (!q) return true;
      return q.split(/\s+/).every((word) => haystack.includes(word));
    };

    const sectionItems = SECTIONS.filter((s) =>
      matches(`${s.label} ${s.tagline} ${s.importPath} ${s.group}`.toLowerCase()),
    ).map((s) => {
      const Icon = s.icon;
      return {
        key: `sec-${s.id}`,
        title: s.label,
        description: s.tagline,
        breadcrumbs: [s.group, s.index],
        icon: <Icon size={15} className="text-primary" />,
        onSelect: () => navigateTo(s.id),
      };
    });

    const entryItems = SEARCH_INDEX.filter((entry) =>
      matches(
        `${entry.title} ${entry.description} ${(entry.keywords ?? []).join(' ')} ${entry.sectionId}`.toLowerCase(),
      ),
    ).map((entry) => {
      const parent = SECTIONS.find((s) => s.id === entry.sectionId);
      const Icon = parent?.icon;
      return {
        key: `cmp-${entry.id}`,
        title: entry.title,
        description: entry.description,
        breadcrumbs: parent ? [parent.label] : undefined,
        icon: Icon ? <Icon size={14} /> : undefined,
        onSelect: () => navigateTo(entry.sectionId, entry.anchorId),
      };
    });

    const isAccentCustomized =
      accentHex.toLowerCase() !== DEFAULT_THEME_ACCENT_HEX.toLowerCase();
    const activeAccentName = resolveThemeAccentName(accentHex);

    const prefItems = [
      {
        key: 'pref-theme',
        title: dark ? 'Switch to Light Paper Theme' : 'Switch to Dark Obsidian Theme',
        description: 'Toggle warm paper / obsidian surface ladder',
        icon: dark ? <Sun size={14} className="text-warning" /> : <Moon size={14} />,
        onSelect: () => {
          setDark((d) => !d);
          setPaletteOpen(false);
          setPaletteQuery('');
        },
      },
      {
        key: 'pref-caret',
        title: caretEnabled ? 'Disable Global Smooth Caret' : 'Enable Global Smooth Caret',
        description: 'Toggle 4-corner spring GlobalCaretLayer',
        icon: <Sparkles size={14} />,
        onSelect: () => {
          setCaretEnabled((c) => !c);
          setPaletteOpen(false);
          setPaletteQuery('');
        },
      },
      {
        key: 'pref-font',
        title: `Cycle UI Typography (current: ${uiFont})`,
        description: 'Switch between Montserrat, System Inter & JetBrains Mono',
        icon: <Type size={14} />,
        onSelect: () => {
          cycleFont();
          setPaletteOpen(false);
          setPaletteQuery('');
        },
      },
      ...(isAccentCustomized
        ? [
            {
              key: 'pref-accent-reset',
              title: 'Reset Theme Accent to Racing Green',
              description: `Restore default #1a4a35 / #34b374 tokens (current: ${activeAccentName})`,
              icon: <RotateCcw size={14} className="text-primary" />,
              onSelect: () => {
                handleAccentReset();
                setPaletteOpen(false);
                setPaletteQuery('');
              },
            },
          ]
        : []),
      ...CURATED_THEME_ACCENTS.map((preset) => ({
        key: `pref-accent-${preset.id}`,
        title: `Theme Accent: ${preset.name}`,
        description: `Re-theme all light & dark tokens to ${preset.hex.toUpperCase()}`,
        icon: (
          <span
            aria-hidden="true"
            className="size-3.5 rounded-full ring-1 ring-black/20 dark:ring-white/25"
            style={{ backgroundColor: preset.hex }}
          />
        ),
        onSelect: () => {
          handleAccentChange(preset.hex);
          setPaletteOpen(false);
          setPaletteQuery('');
        },
      })),
    ].filter((item) => matches(`${item.title} ${item.description}`.toLowerCase()));

    const out: CommandPaletteGroup[] = [];
    if (sectionItems.length > 0) {
      out.push({ key: 'sections', label: 'Sections', items: sectionItems });
    }
    if (entryItems.length > 0) {
      out.push({ key: 'components', label: 'Components & Specimens', items: entryItems });
    }
    if (prefItems.length > 0) {
      out.push({ key: 'preferences', label: 'Studio Controls', items: prefItems });
    }
    return out;
  }, [
    paletteQuery,
    dark,
    caretEnabled,
    uiFont,
    accentHex,
    navigateTo,
    cycleFont,
    handleAccentChange,
    handleAccentReset,
  ]);

  const renderSection = () => {
    switch (active) {
      case 'overview':
        return <OverviewSection onNavigate={navigateTo} />;
      case 'colors':
        return <ColorsSection />;
      case 'surfaces':
        return <SurfacesSection />;
      case 'motion':
        return <MotionSection caretEnabled={caretEnabled} />;
      case 'primitives':
        return <PrimitivesSection />;
      case 'signature':
        return <SignatureSection />;
      case 'ai':
        return <AiSection />;
      case 'effects-charts':
        return <EffectsChartsSection accentHex={accentHex} />;
    }
  };

  const ticketNavigationBody = (
    <div className="flex h-full flex-col justify-between">
      <nav
        aria-label="Design System Sections"
        className="flex-1 space-y-5 overflow-y-auto px-2.5 py-3.5"
      >
        {groups.map((group) => (
          <div key={group}>
            <div className="mb-1.5 flex items-center justify-between px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/75">
              <span>{group}</span>
              <span>{SECTIONS.filter((s) => s.group === group).length}</span>
            </div>
            <div className="space-y-0.5">
              {SECTIONS.filter((s) => s.group === group).map((section) => {
                const Icon = section.icon;
                const isActive = active === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => navigateTo(section.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition-colors',
                      isActive
                        ? 'bg-sidebar-selected text-foreground shadow-2xs'
                        : 'text-muted-foreground hover:bg-hover hover:text-foreground',
                    )}
                  >
                    <span
                      className={cn(
                        'font-mono text-[10px] tabular-nums transition-colors',
                        isActive ? 'font-semibold text-primary' : 'text-rail-glyph',
                      )}
                    >
                      {section.index}
                    </span>
                    <Icon
                      size={15}
                      className={cn(
                        'shrink-0 transition-colors',
                        isActive
                          ? 'text-primary'
                          : 'text-rail-glyph group-hover:text-foreground',
                      )}
                    />
                    <span className="min-w-0 flex-1 truncate">{section.label}</span>
                    <span
                      className={cn(
                        'rounded-md px-1.5 py-0.5 font-number text-[10px] leading-none tabular-nums',
                        isActive
                          ? 'bg-panel text-foreground ring-1 ring-hairline'
                          : 'text-muted-foreground/70',
                      )}
                    >
                      {section.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Live Theme Accent Switcher (Sidebar Inline Card) */}
      <ThemeAccentPicker
        variant="sidebar"
        value={accentHex}
        onChange={handleAccentChange}
        onReset={handleAccentReset}
      />

      {/* Clean Ticket Stub Footer (zero duplicate theme/GitHub controls) */}
      <div className="border-t border-dashed border-hairline-strong px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-foreground">
            <span className="size-1.5 rounded-full bg-tech-green" />
            v0.1.0 MIT
          </span>
          <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground ring-1 ring-hairline">
            font:{uiFont}
          </span>
        </div>
        <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">
          Tactile cinema &amp; editorial paper UI
        </p>
      </div>
    </div>
  );

  return (
    <TooltipProvider delayDuration={350}>
      <div className="flex h-screen overflow-hidden bg-window text-foreground">
        {caretEnabled && <GlobalCaretLayer />}
        <GlobalTooltipLayer />

        {/* Left Dogfooded NavRail (Desktop) */}
        <div className="hidden h-full shrink-0 py-[var(--shell-gap)] pl-[var(--shell-gap)] lg:flex">
          <NavRail
            aria-label="Workspace controls"
            head={
              <NavRailSlot className="laper-nav-rail-slot--head">
                <Tip side="right" tone="ink" offset={12} label="Laper Design — Primitives">
                  <button
                    type="button"
                    onClick={() => navigateTo(DEFAULT_SECTION_ID)}
                    aria-label="Laper Design Home"
                    className="flex size-8 items-center justify-center rounded-xl bg-primary text-[13px] font-bold text-primary-foreground shadow-xs transition-transform active:scale-95"
                  >
                    L
                  </button>
                </Tip>
              </NavRailSlot>
            }
            foot={
              <NavRailButton
                icon={Github}
                label="GitHub Repository"
                hint="MIT"
                onClick={() => window.open(REPO_URL, '_blank', 'noopener,noreferrer')}
              />
            }
          >
            <NavRailGroup>
              <NavRailButton
                icon={Search}
                label="Quick Jump"
                hint="⌘K"
                active={paletteOpen}
                onClick={() => setPaletteOpen(true)}
              />
              <NavRailButton
                icon={dark ? Sun : Moon}
                label={dark ? 'Switch to Light Paper' : 'Switch to Dark Obsidian'}
                hint={dark ? 'Dark' : 'Light'}
                active={dark}
                onClick={() => setDark((d) => !d)}
              />
              <NavRailButton
                icon={Sparkles}
                label="Smooth Spring Caret"
                hint={caretEnabled ? 'On' : 'Off'}
                active={caretEnabled}
                onClick={() => setCaretEnabled((c) => !c)}
              />
              <NavRailButton
                icon={Type}
                label="Cycle UI Font"
                hint={uiFont}
                onClick={cycleFont}
              />
              <ThemeAccentPicker
                variant="rail"
                value={accentHex}
                onChange={handleAccentChange}
                onReset={handleAccentReset}
              />
            </NavRailGroup>
          </NavRail>
        </div>

        {/* Adjacent Dogfooded Ticket Sidebar (Desktop) */}
        <aside
          data-panel="sidebar"
          className="hidden h-full w-[var(--sidebar-width)] shrink-0 py-[var(--shell-gap)] pr-[var(--shell-gap)] lg:block"
        >
          <Ticket
            headSize="brand"
            title={<EtchedBrandHeader />}
            tools={
              <TicketTool
                icon={Search}
                label="Quick Jump (⌘K)"
                onClick={() => setPaletteOpen(true)}
              />
            }
          >
            {ticketNavigationBody}
          </Ticket>
        </aside>

        {/* Mobile Responsive Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/45"
              onClick={() => setMobileNavOpen(false)}
            />
            <aside
              data-panel="sidebar"
              className="relative z-10 flex h-full w-[284px] max-w-[85vw] flex-col bg-window p-[var(--shell-gap)] shadow-2xl"
            >
              <div className="min-h-0 flex-1">
                <Ticket
                  headSize="brand"
                  title={<EtchedBrandHeader />}
                  tools={
                    <TicketTool
                      icon={X}
                      label="Close navigation"
                      onClick={() => setMobileNavOpen(false)}
                    />
                  }
                >
                  {ticketNavigationBody}
                </Ticket>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-1.5 rounded-xl border border-hairline bg-ticket-face p-1.5">
                <button
                  type="button"
                  onClick={() => setDark((d) => !d)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-panel px-2 py-1.5 text-[11px] font-medium text-foreground ring-1 ring-hairline"
                >
                  {dark ? <Sun size={13} className="text-warning" /> : <Moon size={13} />}
                  {dark ? 'Light' : 'Dark'}
                </button>
                <button
                  type="button"
                  onClick={cycleFont}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-panel px-2 py-1.5 font-mono text-[11px] text-foreground ring-1 ring-hairline"
                >
                  <Type size={12} />
                  {uiFont}
                </button>
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub repository"
                  className="inline-flex size-7 items-center justify-center rounded-lg bg-panel text-muted-foreground ring-1 ring-hairline"
                >
                  <Github size={14} />
                </a>
              </div>
            </aside>
          </div>
        )}

        {/* Main Dogfooded SoftPanel Gallery Canvas */}
        <main className="flex h-full min-w-0 flex-1 flex-col p-[var(--shell-gap)] lg:pl-0">
          <SoftPanel className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {/* Minimal Sticky Breadcrumb + ⌘K Trigger Top Bar */}
            <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-hairline bg-panel/95 px-4 md:px-6">
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(true)}
                  aria-label="Open navigation"
                  className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-hover hover:text-foreground lg:hidden"
                >
                  <Menu size={16} />
                </button>
                <nav
                  aria-label="Breadcrumb"
                  className="flex min-w-0 items-center gap-1.5 text-[12px]"
                >
                  <span className="hidden text-muted-foreground sm:inline">
                    {currentMeta.group}
                  </span>
                  <ChevronRight
                    size={13}
                    className="hidden shrink-0 text-rail-glyph sm:inline"
                  />
                  <span className="font-mono text-[11px] font-semibold text-primary tabular-nums">
                    {currentMeta.index}
                  </span>
                  <span className="truncate font-semibold text-foreground">
                    {currentMeta.label}
                  </span>
                </nav>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <CommandPaletteTrigger
                  onClick={() => setPaletteOpen(true)}
                  placeholder="Jump to component..."
                  className="h-8 w-44 rounded-lg px-2.5 py-0 text-[12px] sm:w-64"
                />
              </div>
            </header>

            {/* Gallery Scroll Viewport */}
            <div ref={scrollContainerRef} className="min-h-0 flex-1 overflow-y-auto">
              <div className="mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-12">
                {renderSection()}

                {/* Quiet Prev / Next Exhibition Walkthrough Footer */}
                <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
                  {prevSection ? (
                    <button
                      type="button"
                      onClick={() => navigateTo(prevSection.id)}
                      className="group flex items-center gap-3 rounded-xl border border-hairline bg-ticket-face px-4 py-3 text-left transition-colors hover:border-hairline-strong hover:bg-hover"
                    >
                      <ArrowLeft
                        size={15}
                        className="text-rail-glyph transition-transform group-hover:-translate-x-0.5 group-hover:text-foreground"
                      />
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                          Previous · {prevSection.index}
                        </div>
                        <div className="text-[13px] font-semibold text-foreground">
                          {prevSection.label}
                        </div>
                      </div>
                    </button>
                  ) : (
                    <div />
                  )}

                  {nextSection ? (
                    <button
                      type="button"
                      onClick={() => navigateTo(nextSection.id)}
                      className="group flex items-center gap-3 rounded-xl border border-hairline bg-ticket-face px-4 py-3 text-right transition-colors hover:border-hairline-strong hover:bg-hover"
                    >
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                          Next · {nextSection.index}
                        </div>
                        <div className="text-[13px] font-semibold text-foreground">
                          {nextSection.label}
                        </div>
                      </div>
                      <ArrowRight
                        size={15}
                        className="text-rail-glyph transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                      />
                    </button>
                  ) : (
                    <div />
                  )}
                </footer>
              </div>
            </div>
          </SoftPanel>
        </main>

        {/* Global ⌘K Command Palette */}
        <CommandPalette
          open={paletteOpen}
          onOpenChange={setPaletteOpen}
          query={paletteQuery}
          onQueryChange={setPaletteQuery}
          placeholder="Search sections, components, tokens, or actions..."
          emptyText="No matching sections or components."
          groups={commandGroups}
        />
      </div>
    </TooltipProvider>
  );
}

export default App;
