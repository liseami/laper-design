import { useCallback, useState } from 'react';
import {
  Bell,
  Bookmark,
  CheckCircle2,
  Clapperboard,
  Copy,
  Download,
  Film,
  FolderOpen,
  Inbox,
  Layers,
  MoreHorizontal,
  Play,
  Search,
  Settings,
  Share2,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  Alert,
  AppleCard,
  Badge,
  Button,
  ChipsInput,
  CircleButton,
  CircularProgress,
  CountBadge,
  DatePicker,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  DropdownSelect,
  EmptyState,
  IconButton,
  InlineLoading,
  Input,
  KeyboardHint,
  KeyboardKey,
  Label,
  Loading,
  NavRail,
  NavRailButton,
  NavRailGroup,
  NumberStepper,
  OptionRow,
  Pagination,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  SectionTitle,
  SegmentedControl,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SkeletonLine,
  SkeletonText,
  SoftPanel,
  StatusDot,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tag,
  TagGroup,
  Textarea,
  Tip,
  ToastContainer,
  Toggle,
  type ToastId,
  type ToastProps,
  type ToastType,
} from 'laper-design/primitives';
import { SectionHeader, Specimen } from '../components/Specimen';

/* ═══════════════════════════════════════════════════════════════════════════
 * Showcase Data
 * ═══════════════════════════════════════════════════════════════════════════ */

const BUTTON_VARIANTS = [
  'primary',
  'secondary',
  'outline',
  'ghost',
  'selected',
  'ink',
  'info',
  'warning',
  'danger',
  'dashed',
  'prismatic',
] as const;

const BURN_IN_OVERLAYS = [
  { id: 'timecode', label: 'SMPTE Timecode (TC)', subtitle: 'Burn 24fps reel counter in lower-left safe frame' },
  { id: 'roll', label: 'Camera Roll & Slate', subtitle: 'Display Roll A004 / Take metadata during dailies review' },
  { id: 'lut', label: 'Kodak 2383 Rec.709 LUT', subtitle: 'Bake print-film contrast curve into viewing proxies' },
] as const;

const BUTTONS_CODE = `import { Button, CircleButton, IconButton, KeyboardHint, KeyboardKey } from 'laper-design/primitives';

<Button
  variant="primary"
  leftIcon={<Sparkles className="size-3.5" />}
  onClick={async () => await lockSceneCut('SC-14')}
>
  Lock Scene Cut
</Button>
<CircleButton icon={<Play />} active />
<IconButton icon={<Bookmark />} title="Bookmark Take" />
<KeyboardHint keys={['Cmd', 'K']} />
<KeyboardKey label="SPACE" size="medium" />`;

const CONTROLS_CODE = `import { Toggle, OptionRow, SegmentedControl, Tabs } from 'laper-design/primitives';

<Toggle size="base" checked={autoSync} onChange={setAutoSync} />
<OptionRow
  icon={Film}
  label="Hollywood Screenplay PDF"
  subtitle="12pt Courier with exact page-break margins"
  selected={format === 'pdf'}
  onClick={() => setFormat('pdf')}
/>
<SegmentedControl
  value={view}
  onChange={setView}
  items={[
    { value: 'script', label: 'Script', icon: Film },
    { value: 'beats', label: 'Beats', icon: Layers, badge: 6 },
    { value: 'shots', label: 'Shots', icon: Clapperboard },
  ]}
/>`;

const FORMS_CODE = `import { Input, Textarea, Select, NumberStepper, ChipsInput, DatePicker, Progress, CircularProgress } from 'laper-design/primitives';

<Input className="glow-input" defaultValue="INT. RAINY DINER — NIGHT" />
<NumberStepper value={takeCount} onChange={setTakeCount} min={1} max={99} />
<ChipsInput label="Production Tags" value={tags} onChange={setTags} />
<DatePicker label="Principal Photography" value={shootDate} onChange={setShootDate} />
<Progress value={renderPct} showPercentage />
<CircularProgress value={renderPct} showPercentage variant="success" />`;

const FEEDBACK_CODE = `import { Alert, ToastContainer, Tip, Popover, DropdownMenu, Loading, SkeletonText } from 'laper-design/primitives';

const confirmed = await Alert.confirm({
  title: 'Lock Final Cut?',
  message: 'Freeze *Scene 14* and notify all department heads?',
});
<Tip label="Unified Laper tooltip with scale .9 → 1 motion">
  <span>Hover for Tip</span>
</Tip>`;

const SURFACES_CODE = `import { NavRail, NavRailGroup, NavRailButton, SoftPanel, AppleCard, Pagination, EmptyState } from 'laper-design/primitives';

<SoftPanel className="p-4">
  <AppleCard radius="xl" shadowLevel={2} className="p-3.5">
    Reel 04 · 12 Locked Takes
  </AppleCard>
</SoftPanel>
<Pagination page={page} perPage={10} totalCount={84} setPage={setPage}>
  <Pagination.Info />
  <Pagination.Controls />
</Pagination>`;

/* ═══════════════════════════════════════════════════════════════════════════
 * Section
 * ═══════════════════════════════════════════════════════════════════════════ */

export function PrimitivesSection() {
  // Buttons & actions
  const [circleActive, setCircleActive] = useState(true);
  const [circleLoading, setCircleLoading] = useState(false);

  // Selection controls
  const [toggleSm, setToggleSm] = useState(true);
  const [toggleBase, setToggleBase] = useState(true);
  const [toggleLg, setToggleLg] = useState(false);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'fdx' | 'fountain'>('pdf');
  const [burnIns, setBurnIns] = useState<string[]>(['timecode', 'lut']);
  const [segment, setSegment] = useState<string | number>('script');

  // Forms & progress
  const [projectMode, setProjectMode] = useState('cinema');
  const [frameRate, setFrameRate] = useState('24 fps (Cinema)');
  const [takeCount, setTakeCount] = useState(12);
  const [chips, setChips] = useState<string[]>(['INT. NIGHT', 'NOIR', '35MM', 'ANAMORPHIC']);
  const [shootDate, setShootDate] = useState('2026-11-27');
  const [renderPct, setRenderPct] = useState(74);

  // Feedback & surfaces
  const [alertResult, setAlertResult] = useState('Ready — trigger any imperative Alert dialog');
  const [page, setPage] = useState(2);
  const [railTab, setRailTab] = useState('scenes');

  const [toasts, setToasts] = useState<ToastProps[]>([]);
  const pushToast = useCallback((type: ToastType, title: string, message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, title, message, duration: 4200 }]);
  }, []);
  const requestCloseToast = useCallback((id: ToastId) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, closing: true } : t)));
  }, []);
  const removeToast = useCallback((id: ToastId) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleBurnIn = (id: string) => {
    setBurnIns((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-12">
      <SectionHeader
        eyebrow="05 · COMPONENTS"
        title="Primitives"
        description="Tactile desktop controls engineered on Radix accessibility primitives, warm paper tokens, and spring micro-physics."
        importPath="laper-design/primitives"
        stats={[
          { label: 'Components', value: '32+' },
          { label: 'A11y Core', value: 'Radix UI' },
          { label: 'Focus', value: 'Glow Ring' },
        ]}
      />

      {/* ━━━ 01 · Buttons, Circle/Icon Actions & Keyboard Hints ━━━ */}
      <Specimen
        id="primitives-buttons"
        index="01"
        title="Buttons, Actions & Keycaps"
        subtitle="Eleven tactile Button variants, automatic Promise loading state, circular & icon actions, and sculpted keyboard hints."
        importPath="laper-design/primitives"
        surface="panel"
        code={BUTTONS_CODE}
      >
        <div className="space-y-6">
          <div className="space-y-2.5">
            <SectionTitle>All Variants</SectionTitle>
            <div className="flex flex-wrap items-center gap-2.5">
              {BUTTON_VARIANTS.map((variant) => (
                <Button
                  key={variant}
                  variant={variant}
                  size="medium"
                  onClick={() => pushToast('info', `Button · ${variant}`, 'Tactile press registered.')}
                >
                  {variant}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 border-t border-hairline pt-6 lg:grid-cols-3">
            {/* Sizes + Async Promise */}
            <div className="space-y-3">
              <SectionTitle>Sizes &amp; Async Promise Loading</SectionTitle>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button variant="secondary" size="small">
                  Small
                </Button>
                <Button variant="secondary" size="medium">
                  Medium
                </Button>
                <Button variant="secondary" size="large">
                  Large
                </Button>
              </div>
              <div className="pt-1">
                <Button
                  variant="primary"
                  size="medium"
                  leftIcon={<Sparkles className="size-3.5" />}
                  onClick={async () => {
                    await new Promise((resolve) => setTimeout(resolve, 1100));
                    pushToast('success', 'Scene Cut Locked', 'SC-14 synced to Loro CRDT checkpoint.');
                  }}
                >
                  Lock Scene Cut (1.1s Promise)
                </Button>
              </div>
            </div>

            {/* CircleButton & IconButton */}
            <div className="space-y-3">
              <SectionTitle>CircleButton &amp; IconButton</SectionTitle>
              <div className="flex flex-wrap items-center gap-3">
                <CircleButton
                  icon={<Play />}
                  active={circleActive}
                  title="Toggle reel playback"
                  onClick={() => setCircleActive((v) => !v)}
                />
                <CircleButton
                  icon={<Wand2 />}
                  loading={circleLoading}
                  title="Simulate AI pass"
                  onClick={() => {
                    setCircleLoading(true);
                    window.setTimeout(() => {
                      setCircleLoading(false);
                      pushToast('success', 'Lighting Pass Ready', 'Storyboard keyframe updated.');
                    }, 1200);
                  }}
                />
                <span className="h-5 w-px bg-hairline" />
                <IconButton
                  icon={<Bookmark />}
                  size="sm"
                  title="Bookmark Take (sm)"
                  onClick={() => pushToast('info', 'Take Bookmarked', 'Pinned to director selects.')}
                />
                <IconButton
                  icon={<Share2 />}
                  size="md"
                  title="Share Dailies Link (md)"
                  onClick={() => pushToast('success', 'Link Copied', 'Read-only screening link ready.')}
                />
                <IconButton
                  icon={<Sliders />}
                  size="lg"
                  title="Camera Settings (lg)"
                  onClick={() => pushToast('info', 'Lens Kit', '35mm Cooke Panchro · T2.2')}
                />
              </div>
            </div>

            {/* KeyboardHint & KeyboardKey */}
            <div className="space-y-3">
              <SectionTitle>KeyboardHint &amp; KeyboardKey</SectionTitle>
              <div className="flex flex-wrap items-center gap-3">
                <KeyboardHint keys={['Cmd', 'K']} />
                <KeyboardHint keys={['Shift', 'Enter']} />
                <KeyboardHint keyName="Esc" />
              </div>
              <div className="flex flex-wrap items-end gap-2 pt-1">
                <KeyboardKey label="⌘" size="small" />
                <KeyboardKey label="K" size="medium" />
                <KeyboardKey label="SPACE" size="large" />
              </div>
            </div>
          </div>
        </div>
      </Specimen>

      {/* ━━━ 02 · Selection Controls & Navigation ━━━ */}
      <Specimen
        id="primitives-controls"
        index="02"
        title="Selection Controls & Navigation"
        subtitle="Squircle Toggle switches, single & multi-select OptionRows, spring-gliding SegmentedControl, and Radix Tabs."
        importPath="laper-design/primitives"
        surface="panel"
        code={CONTROLS_CODE}
      >
        <div className="space-y-6">
          {/* Toggles + SegmentedControl */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3">
              <SectionTitle>Squircle Toggles (sm · base · lg)</SectionTitle>
              <div className="flex flex-col gap-3 rounded-xl border border-hairline bg-background p-4">
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-foreground">Live CRDT Sync</div>
                    <div className="text-xs text-muted-foreground">Stream live edits to collaborative room</div>
                  </div>
                  <Toggle size="sm" checked={toggleSm} onChange={setToggleSm} aria-label="Live CRDT Sync" />
                </label>
                <div className="h-px bg-hairline" />
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-foreground">Lock Scene Numbers</div>
                    <div className="text-xs text-muted-foreground">Insert A/B revisions without renumbering</div>
                  </div>
                  <Toggle size="base" checked={toggleBase} onChange={setToggleBase} aria-label="Lock Scene Numbers" />
                </label>
                <div className="h-px bg-hairline" />
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-foreground">Director Commentary Track</div>
                    <div className="text-xs text-muted-foreground">Pin audio notes to scene headings</div>
                  </div>
                  <Toggle size="lg" checked={toggleLg} onChange={setToggleLg} aria-label="Director Commentary Track" />
                </label>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2.5">
                <SectionTitle>Spring SegmentedControl</SectionTitle>
                <SegmentedControl
                  value={segment}
                  onChange={setSegment}
                  items={[
                    { value: 'script', label: 'Script', icon: Film },
                    { value: 'beats', label: 'Beats', icon: Layers, badge: 6 },
                    { value: 'shots', label: 'Shots', icon: Clapperboard },
                  ]}
                />
              </div>

              <div className="space-y-2.5">
                <SectionTitle>Radix Tabs</SectionTitle>
                <Tabs defaultValue="outline">
                  <TabsList>
                    <TabsTrigger value="outline">Outline</TabsTrigger>
                    <TabsTrigger value="cast">Cast (8)</TabsTrigger>
                    <TabsTrigger value="locations">Locations (14)</TabsTrigger>
                  </TabsList>
                  <TabsContent
                    value="outline"
                    className="mt-2.5 rounded-xl border border-hairline bg-background p-3.5 text-sm text-muted-foreground"
                  >
                    Three-act noir structure with 42 beat cards derived automatically from{' '}
                    <code className="font-mono text-xs text-foreground">scene_heading</code> blocks.
                  </TabsContent>
                  <TabsContent
                    value="cast"
                    className="mt-2.5 rounded-xl border border-hairline bg-background p-3.5 text-sm text-muted-foreground"
                  >
                    8 principal roles extracted from dialogue cues — led by Elena Vance (48 scenes) and Marcus Chen (31 scenes).
                  </TabsContent>
                  <TabsContent
                    value="locations"
                    className="mt-2.5 rounded-xl border border-hairline bg-background p-3.5 text-sm text-muted-foreground"
                  >
                    14 INT/EXT sets grouped by lighting call: 9 Night, 3 Dusk, 2 Dawn exteriors.
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </div>

          {/* OptionRow: Single-Select & Multi-Select */}
          <div className="grid gap-6 border-t border-hairline pt-6 lg:grid-cols-2">
            <div className="space-y-2.5">
              <SectionTitle>OptionRow · Single-Select (Master Export)</SectionTitle>
              <OptionRow
                icon={Film}
                label="Hollywood Screenplay PDF"
                subtitle="12pt Courier with proper scene-break pagination"
                selected={exportFormat === 'pdf'}
                onClick={() => setExportFormat('pdf')}
              />
              <OptionRow
                icon={Clapperboard}
                label="Final Draft (.fdx)"
                subtitle="Round-trip XML script structure with revision colors"
                selected={exportFormat === 'fdx'}
                onClick={() => setExportFormat('fdx')}
              />
              <OptionRow
                icon={Layers}
                label="Fountain Plain Text"
                subtitle="Diff-friendly archival screenplay format"
                selected={exportFormat === 'fountain'}
                onClick={() => setExportFormat('fountain')}
              />
            </div>

            <div className="space-y-2.5">
              <SectionTitle>OptionRow · Multi-Select (Dailies Burn-Ins · {burnIns.length} active)</SectionTitle>
              {BURN_IN_OVERLAYS.map((item) => (
                <OptionRow
                  key={item.id}
                  label={item.label}
                  subtitle={item.subtitle}
                  selected={burnIns.includes(item.id)}
                  onClick={() => toggleBurnIn(item.id)}
                />
              ))}
            </div>
          </div>
        </div>
      </Specimen>

      {/* ━━━ 03 · Form Inputs, Pickers & Progress ━━━ */}
      <Specimen
        id="primitives-forms"
        index="03"
        title="Form Controls, DatePicker & Progress"
        subtitle="Glow-ring Inputs, Textareas, Select & DropdownSelect, NumberStepper, ChipsInput, ISO DatePicker, and linear/circular Progress."
        importPath="laper-design/primitives"
        surface="panel"
        code={FORMS_CODE}
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="prim-scene-heading">Scene Heading (.glow-input)</Label>
              <Input
                id="prim-scene-heading"
                className="glow-input"
                defaultValue="INT. RAINY DINER — NIGHT"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prim-director-notes">Director Notes</Label>
              <Textarea
                id="prim-director-notes"
                rows={3}
                defaultValue="Slow 35mm dolly push across rain-streaked glass. Hold on the brass chronometer until the waitress pours the second cup."
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <DatePicker
                label="Principal Photography"
                value={shootDate}
                onChange={setShootDate}
              />
              <div className="flex flex-col justify-between gap-1.5">
                <Label>Planned Takes</Label>
                <div className="flex h-9 items-center">
                  <NumberStepper value={takeCount} onChange={setTakeCount} min={1} max={99} />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Project Workspace</Label>
                <Select value={projectMode} onValueChange={setProjectMode}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose workspace" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="script">Screenplay</SelectItem>
                    <SelectItem value="cinema">Cinema Studio</SelectItem>
                    <SelectItem value="novel">Novel</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Capture Frame Rate</Label>
                <DropdownSelect value={frameRate}>
                  {['24 fps (Cinema)', '30 fps (Broadcast)', '48 fps (High Frame)', '60 fps (Slow-Mo)'].map(
                    (opt) => (
                      <DropdownMenuItem key={opt} onClick={() => setFrameRate(opt)}>
                        {opt}
                      </DropdownMenuItem>
                    ),
                  )}
                </DropdownSelect>
              </div>
            </div>

            <ChipsInput
              label="Production Tags"
              value={chips}
              onChange={setChips}
              placeholder="Type tag + Enter..."
            />

            {/* Progress & CircularProgress */}
            <div className="space-y-3 rounded-xl border border-hairline bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <SectionTitle>Render Queue Progress</SectionTitle>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="small"
                    onClick={() => setRenderPct((p) => Math.max(10, p - 15))}
                  >
                    −15%
                  </Button>
                  <Button
                    variant="secondary"
                    size="small"
                    onClick={() => setRenderPct((p) => (p >= 100 ? 25 : Math.min(100, p + 15)))}
                  >
                    +15%
                  </Button>
                </div>
              </div>

              <div className="space-y-2.5">
                <Progress value={renderPct} size="medium" showPercentage />
                <Progress value={Math.min(100, renderPct + 18)} variant="success" size="small" showPercentage />
                <Progress value={Math.max(12, renderPct - 24)} variant="warning" size="small" showPercentage />
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <CircularProgress value={renderPct} size={46} strokeWidth={5} showPercentage />
                <CircularProgress value={92} size={46} strokeWidth={5} variant="success" showPercentage />
                <CircularProgress value={48} size={46} strokeWidth={5} variant="warning" showPercentage />
                <span className="text-xs text-muted-foreground">
                  Reel 04 ProRes 422 HQ transcode · {takeCount} takes queued
                </span>
              </div>
            </div>
          </div>
        </div>
      </Specimen>

      {/* ━━━ 04 · Feedback, Overlays & Loading ━━━ */}
      <Specimen
        id="primitives-feedback"
        index="04"
        title="Feedback, Overlays & Loading"
        subtitle="Imperative Alert promises, stacked Toasts, unified Tip tooltips, Popovers, Radix DropdownMenu, and organic skeletons."
        importPath="laper-design/primitives"
        surface="panel"
        code={FEEDBACK_CODE}
      >
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Alerts, Toasts, Tip, Popover, DropdownMenu */}
          <div className="space-y-4">
            <SectionTitle>Imperative Alerts &amp; Live Toasts</SectionTitle>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="small"
                onClick={async () => {
                  const ok = await Alert.confirm({
                    title: 'Lock Scene 14?',
                    message: 'Freeze *INT. RAINY DINER — NIGHT* and notify all department heads?',
                  });
                  setAlertResult(ok ? 'Alert.confirm → Confirmed' : 'Alert.confirm → Cancelled');
                }}
              >
                Alert.confirm
              </Button>
              <Button
                variant="danger"
                size="small"
                leftIcon={<Trash2 className="size-3.5" />}
                onClick={async () => {
                  const ok = await Alert.delete('Take 03B', {
                    message: 'Remove *Take 03B* from Reel 04 permanently?',
                  });
                  setAlertResult(ok ? 'Alert.delete → Deleted' : 'Alert.delete → Kept');
                }}
              >
                Alert.delete
              </Button>
              <Button
                variant="outline"
                size="small"
                leftIcon={<CheckCircle2 className="size-3.5" />}
                onClick={async () => {
                  await Alert.success(
                    'Master Delivered',
                    'DCP package verified with zero dropped frames.',
                  );
                  setAlertResult('Alert.success → Acknowledged');
                }}
              >
                Alert.success
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="small"
                leftIcon={<Bell className="size-3.5" />}
                onClick={() =>
                  pushToast('success', 'Checkpoint Saved', 'CRDT snapshot persisted to cloud storage.')
                }
              >
                Toast Success
              </Button>
              <Button
                variant="outline"
                size="small"
                onClick={() =>
                  pushToast('warning', 'GPU Queue Busy', 'Storyboard worker scaling to 4 replicas.')
                }
              >
                Toast Warning
              </Button>
              <Button
                variant="outline"
                size="small"
                onClick={() =>
                  pushToast('error', 'Audio Drift Detected', 'Sound Roll 08 offset by +2 frames.')
                }
              >
                Toast Error
              </Button>
            </div>

            <div className="rounded-lg border border-hairline bg-background px-3 py-2 font-mono text-xs text-muted-foreground">
              {alertResult}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Tip label="Unified Laper tooltip with scale 0.9 → 1 motion">
                <span className="cursor-help text-xs font-medium text-foreground underline decoration-dashed underline-offset-4">
                  Hover for Tip
                </span>
              </Tip>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="secondary" size="small">
                    Inspect Popover
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-3.5 text-sm">
                  <div className="font-semibold text-foreground">Camera Roll A004</div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Cooke Panchro 35mm · T2.2 · 800 ASA · Synced with Sound Roll 08 via SMPTE jam-sync.
                  </p>
                </PopoverContent>
              </Popover>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="small" leftIcon={<MoreHorizontal className="size-3.5" />}>
                    Scene Actions
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-52">
                  <DropdownMenuLabel>SC-14 · Rainy Diner</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => pushToast('info', 'Duplicated Scene', 'Created SC-14A revision.')}
                  >
                    <Copy className="mr-2 size-3.5" />
                    Duplicate Scene
                    <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => pushToast('success', 'Exported Sides', 'Generated actor sides PDF.')}
                  >
                    <Download className="mr-2 size-3.5" />
                    Export Actor Sides
                    <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => pushToast('warning', 'Scene Archived', 'Moved SC-14 to cut bin.')}
                  >
                    <Trash2 className="mr-2 size-3.5" />
                    Move to Cut Bin
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Loading & Skeletons */}
          <div className="space-y-4 rounded-xl border border-hairline bg-background p-4">
            <SectionTitle>Loading Spinners &amp; Organic Skeletons</SectionTitle>
            <div className="flex flex-wrap items-center gap-5">
              <Loading size="sm" />
              <Loading size="md" />
              <Loading size="lg" />
              <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                <InlineLoading size={14} /> Syncing Loro snapshot…
              </span>
            </div>
            <div className="space-y-3 border-t border-hairline pt-4">
              <SkeletonLine className="h-4 w-2/5" />
              <SkeletonText lines={3} />
            </div>
          </div>
        </div>
      </Specimen>

      {/* ━━━ 05 · Layout, Navigation, Badges & EmptyState ━━━ */}
      <Specimen
        id="primitives-surfaces"
        index="05"
        title="Workspace Surfaces, Badges & Pagination"
        subtitle="Fixed-width NavRail, zero-shadow SoftPanel, layered AppleCard, compound Pagination, semantic Badges, and wired EmptyState."
        importPath="laper-design/primitives"
        surface="window"
        code={SURFACES_CODE}
      >
        <div className="space-y-6">
          <div className="grid gap-4 lg:grid-cols-[auto_1fr_1fr]">
            {/* NavRail mini specimen */}
            <div className="h-72 overflow-hidden rounded-xl border border-hairline bg-window">
              <NavRail
                foot={
                  <NavRailButton
                    icon={Settings}
                    label="Studio Settings"
                    active={railTab === 'settings'}
                    onClick={() => setRailTab('settings')}
                  />
                }
              >
                <NavRailGroup>
                  <NavRailButton
                    icon={Film}
                    label="Scenes"
                    active={railTab === 'scenes'}
                    onClick={() => setRailTab('scenes')}
                  />
                  <NavRailButton
                    icon={Search}
                    label="Script Search"
                    active={railTab === 'search'}
                    onClick={() => setRailTab('search')}
                  />
                  <NavRailButton
                    icon={FolderOpen}
                    label="Dailies Vault"
                    active={railTab === 'assets'}
                    onClick={() => setRailTab('assets')}
                  />
                </NavRailGroup>
              </NavRail>
            </div>

            {/* SoftPanel + nested AppleCard */}
            <SoftPanel className="flex flex-col justify-between p-4">
              <div className="space-y-2">
                <SectionTitle>SoftPanel</SectionTitle>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Brightest workspace plane (<code className="font-mono text-foreground">bg-panel</code> + hairline border, zero shadow). Active rail route:{' '}
                  <strong className="font-semibold text-foreground">{railTab}</strong>.
                </p>
              </div>
              <AppleCard radius="xl" shadowLevel={2} className="mt-4 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-foreground">Reel 04 · Midnight Harbor</span>
                  <CountBadge count={12} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Squircle AppleCard elevated with layered optical shadow over SoftPanel.
                </p>
              </AppleCard>
            </SoftPanel>

            {/* Wired EmptyState */}
            <div className="flex items-center justify-center rounded-xl border border-hairline bg-panel">
              <EmptyState
                size="sm"
                icon={<Inbox className="size-8 text-muted-foreground/70" />}
                title="No dailies uploaded yet"
                description="Drop camera rolls here to sync timecodes with your shot list."
                action={
                  <Button
                    variant="primary"
                    size="small"
                    leftIcon={<Upload className="size-3.5" />}
                    onClick={() =>
                      pushToast(
                        'success',
                        'Camera Roll Queued',
                        'Roll A004 (14 takes) added to ingest pipeline.',
                      )
                    }
                  >
                    Upload Camera Roll
                  </Button>
                }
              />
            </div>
          </div>

          {/* Badges, Tags, StatusDot + Pagination */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-4 rounded-xl border border-hairline bg-panel p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary">Primary</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="success">Synced</Badge>
                <Badge variant="error">Conflict</Badge>
                <CountBadge count={14} />
                <CountBadge count={128} />
              </div>

              <div className="flex flex-wrap items-center gap-5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <StatusDot state="idle" /> idle
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <StatusDot state="generating" /> generating
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <StatusDot state="done" /> done
                </span>
              </div>

              <TagGroup>
                <Tag color="primary">Act I</Tag>
                <Tag color="success">Picture Lock</Tag>
                <Tag color="warning">Color Grade</Tag>
                <Tag color="default">EXT. NIGHT</Tag>
                <Tag color="danger">Omitted</Tag>
              </TagGroup>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-panel p-4">
              <div>
                <SectionTitle>Compound Pagination</SectionTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  Controlled page state with shared-border button bar and inline jump input across 84 screenplay scenes.
                </p>
              </div>
              <Pagination page={page} perPage={10} totalCount={84} setPage={setPage}>
                <Pagination.Info />
                <Pagination.Controls />
              </Pagination>
            </div>
          </div>
        </div>
      </Specimen>

      <ToastContainer
        toasts={toasts}
        requestCloseToast={requestCloseToast}
        removeToast={removeToast}
      />
    </div>
  );
}
