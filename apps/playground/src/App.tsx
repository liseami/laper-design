import { useEffect, useState } from 'react';
import { Github, Menu, Moon, Sparkles, Sun, Type, X } from 'lucide-react';
import { GlobalCaretLayer } from 'laper-design/caret';
import { GlobalTooltipLayer, TooltipProvider } from 'laper-design/primitives';
import { cn } from 'laper-design/utils';
import { AiSection } from './sections/AiSection';
import { ColorsSection } from './sections/ColorsSection';
import { EffectsChartsSection } from './sections/EffectsChartsSection';
import { MotionSection } from './sections/MotionSection';
import { OverviewSection } from './sections/OverviewSection';
import { PrimitivesSection } from './sections/PrimitivesSection';
import { SECTIONS, type SectionId } from './sections/registry';
import { SignatureSection } from './sections/SignatureSection';
import { SurfacesSection } from './sections/SurfacesSection';

type UiFont = 'system' | 'montserrat' | 'mono';
const REPO_URL = 'https://github.com/liseami/laper-design';

export function App() {
  const [active, setActive] = useState<SectionId>('overview');
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('laper-design-theme') === 'dark';
  });
  const [caretEnabled, setCaretEnabled] = useState(true);
  const [uiFont, setUiFont] = useState<UiFont>('system');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      window.localStorage.setItem('laper-design-theme', dark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [dark]);

  useEffect(() => {
    document.documentElement.dataset.uiFont = uiFont;
  }, [uiFont]);

  const currentMeta = SECTIONS.find((s) => s.id === active) ?? SECTIONS[0]!;
  const groups = ['Foundation', 'Components'] as const;

  const renderSection = () => {
    switch (active) {
      case 'overview':
        return <OverviewSection />;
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
        return <EffectsChartsSection />;
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="px-4 pb-3 pt-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground shadow-xs">
              L
            </span>
            <span className="text-base font-bold tracking-tight text-foreground">Laper Design</span>
          </div>
          <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground ring-1 ring-hairline">
            v0.1.0
          </span>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Tactile cinema &amp; editorial paper UI
        </p>
      </div>

      <div className="mx-3 border-t border-dashed border-hairline-strong" />

      <nav aria-label="Design System Sections" className="flex-1 space-y-4 overflow-y-auto px-2.5 py-3">
        {groups.map((group) => (
          <div key={group}>
            <div className="px-2 pb-1.5 text-xs font-medium text-muted-foreground/70">{group}</div>
            <div className="space-y-0.5">
              {SECTIONS.filter((s) => s.group === group).map((section) => {
                const Icon = section.icon;
                const isActive = active === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => {
                      setActive(section.id);
                      setMobileNavOpen(false);
                    }}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-sidebar-selected text-foreground shadow-2xs'
                        : 'text-muted-foreground hover:bg-hover hover:text-foreground',
                    )}
                  >
                    <Icon
                      className={cn(
                        'size-4 shrink-0',
                        isActive ? 'text-primary' : 'text-rail-glyph',
                      )}
                    />
                    <span className="truncate">{section.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-2 border-t border-dashed border-hairline-strong p-3">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-hairline bg-panel px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-hover"
          >
            {dark ? <Sun className="size-3.5 text-warning" /> : <Moon className="size-3.5 text-primary" />}
            {dark ? 'Light' : 'Dark'}
          </button>
          <button
            type="button"
            onClick={() => setCaretEnabled((c) => !c)}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
              caretEnabled
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-hairline bg-panel text-muted-foreground hover:bg-hover',
            )}
          >
            <Sparkles className="size-3.5" />
            Caret {caretEnabled ? 'On' : 'Off'}
          </button>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-hairline bg-panel px-2 py-1 text-xs">
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Type className="size-3" />
            Font
          </span>
          <div className="flex items-center gap-0.5">
            {(['system', 'montserrat', 'mono'] as const).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setUiFont(preset)}
                className={cn(
                  'rounded px-1.5 py-0.5 font-mono text-[10px] capitalize transition-colors',
                  uiFont === preset
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-hairline bg-panel px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
        >
          <Github className="size-3.5" />
          liseami/laper-design
        </a>
      </div>
    </div>
  );

  return (
    <TooltipProvider delayDuration={450}>
      <div className="flex min-h-screen bg-window text-foreground">
        {caretEnabled && <GlobalCaretLayer />}
        <GlobalTooltipLayer />

        <aside
          data-panel="sidebar"
          className="sticky top-0 hidden h-screen w-64 shrink-0 p-[var(--shell-gap)] lg:block"
        >
          <div className="h-full overflow-hidden rounded-window border border-hairline bg-ticket-face">
            {sidebarContent}
          </div>
        </aside>

        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-black/40" onClick={() => setMobileNavOpen(false)} />
            <aside
              data-panel="sidebar"
              className="relative z-10 h-full w-64 border-r border-hairline bg-ticket-face shadow-xl"
            >
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
                className="absolute right-2.5 top-3 rounded-lg p-1 text-muted-foreground hover:bg-hover hover:text-foreground"
              >
                <X className="size-4" />
              </button>
              {sidebarContent}
            </aside>
          </div>
        )}

        <main className="min-w-0 flex-1 p-[var(--shell-gap)] lg:pl-0">
          <div className="min-h-[calc(100vh-12px)] rounded-window border border-hairline bg-panel">
            <header className="sticky top-0 z-20 flex h-[var(--panel-header-height)] items-center justify-between gap-3 border-b border-hairline bg-panel/95 px-4 md:px-6">
              <div className="flex min-w-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(true)}
                  aria-label="Open navigation"
                  className="rounded-lg p-1 text-muted-foreground hover:bg-hover hover:text-foreground lg:hidden"
                >
                  <Menu className="size-4" />
                </button>
                <h2 className="truncate text-base font-semibold text-foreground">
                  {currentMeta.label}
                </h2>
                <span className="hidden text-xs text-muted-foreground sm:inline">
                  — {currentMeta.tagline}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDark((d) => !d)}
                  aria-label="Toggle color theme"
                  className="inline-flex size-7 items-center justify-center rounded-lg border border-hairline bg-ticket-face text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
                >
                  {dark ? <Sun className="size-3.5 text-warning" /> : <Moon className="size-3.5" />}
                </button>
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub repository"
                  className="inline-flex size-7 items-center justify-center rounded-lg border border-hairline bg-ticket-face text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
                >
                  <Github className="size-3.5" />
                </a>
              </div>
            </header>

            <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-8">{renderSection()}</div>
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}

export default App;
