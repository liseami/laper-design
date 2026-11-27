import { useCallback, useState } from 'react';
import {
  Bell,
  Clapperboard,
  Film,
  FolderOpen,
  Inbox,
  Layers,
  Plus,
  Search,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  Alert,
  AppleCard,
  Badge,
  Button,
  ChipsInput,
  CountBadge,
  DropdownMenuItem,
  DropdownSelect,
  EmptyState,
  InlineLoading,
  Input,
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
import { DemoFrame } from '../components/DemoFrame';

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

export function PrimitivesSection() {
  const [toggleSm, setToggleSm] = useState(true);
  const [toggleBase, setToggleBase] = useState(true);
  const [toggleLg, setToggleLg] = useState(false);

  const [exportFormat, setExportFormat] = useState<'pdf' | 'fdx' | 'fountain'>('pdf');
  const [selectVal, setSelectVal] = useState('cinema');
  const [dropdownVal, setDropdownVal] = useState('24 fps (Cinema)');
  const [fps, setFps] = useState(24);
  const [chips, setChips] = useState<string[]>(['INT. NIGHT', 'NOIR', '35MM']);
  const [segment, setSegment] = useState<string | number>('script');
  const [page, setPage] = useState(2);
  const [railTab, setRailTab] = useState('scenes');
  const [alertResult, setAlertResult] = useState<string>('Click any trigger to test Alert');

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

  return (
    <div className="space-y-6">
      {/* Buttons & Async Promise Loading */}
      <DemoFrame
        title="Buttons & Promise Auto-Loading"
        description="Every tactile variant plus automatic loading management when onClick returns a Promise."
        badge="Button"
        code={`<Button variant="primary" onClick={async () => saveProject()}>
  Save Scene
</Button>`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          {BUTTON_VARIANTS.map((variant) => (
            <Button key={variant} variant={variant} size="medium">
              {variant}
            </Button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-hairline pt-4">
          <Button
            variant="primary"
            size="medium"
            leftIcon={<Sparkles className="size-3.5" />}
            onClick={() => new Promise((resolve) => setTimeout(resolve, 1100))}
          >
            Async Promise (1.1s)
          </Button>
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
      </DemoFrame>

      {/* Toggle, OptionRow & Status/Badges */}
      <div className="grid gap-4 lg:grid-cols-2">
        <DemoFrame
          title="Toggle & OptionRow"
          description="Squircle Toggle switches and dot-indicator OptionRows (zero checkbox chrome)."
          badge="Toggle · OptionRow"
        >
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <Toggle size="sm" checked={toggleSm} onChange={setToggleSm} aria-label="Small toggle" />
              <span>sm</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <Toggle
                size="base"
                checked={toggleBase}
                onChange={setToggleBase}
                aria-label="Base toggle"
              />
              <span>base</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <Toggle size="lg" checked={toggleLg} onChange={setToggleLg} aria-label="Large toggle" />
              <span>lg</span>
            </label>
          </div>

          <div className="mt-4 space-y-2">
            <SectionTitle>Export Format</SectionTitle>
            <OptionRow
              icon={Film}
              label="Hollywood Screenplay PDF"
              subtitle="12pt Courier with proper page-break margins"
              selected={exportFormat === 'pdf'}
              onClick={() => setExportFormat('pdf')}
            />
            <OptionRow
              icon={Clapperboard}
              label="Final Draft (.fdx)"
              subtitle="Round-trip compatible XML script structure"
              selected={exportFormat === 'fdx'}
              onClick={() => setExportFormat('fdx')}
            />
            <OptionRow
              icon={Layers}
              label="Fountain Plain Text"
              subtitle="Version-control friendly markdown screenplay"
              selected={exportFormat === 'fountain'}
              onClick={() => setExportFormat('fountain')}
            />
          </div>
        </DemoFrame>

        <DemoFrame
          title="Badges, Tags & Status"
          description="Solid pill badges, semantic status dots, and tabular count badges."
          badge="Badge · Tag · StatusDot"
        >
          <div className="space-y-4">
            <div>
              <SectionTitle>Badges &amp; Counts</SectionTitle>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant="primary">Primary</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="success">Synced</Badge>
                <Badge variant="error">Error</Badge>
                <CountBadge count={12} />
                <CountBadge count={128} />
              </div>
            </div>

            <div>
              <SectionTitle>StatusDot States</SectionTitle>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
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
            </div>

            <div>
              <SectionTitle>Tags</SectionTitle>
              <div className="mt-2">
                <TagGroup>
                  <Tag color="primary">Act I</Tag>
                  <Tag color="success">Locked</Tag>
                  <Tag color="warning">Draft</Tag>
                  <Tag color="default">EXT. DAY</Tag>
                  <Tag color="danger">Cut</Tag>
                </TagGroup>
              </div>
            </div>
          </div>
        </DemoFrame>
      </div>

      {/* Form Controls */}
      <DemoFrame
        title="Form Controls"
        description="Inputs, textareas, Radix Select, DropdownSelect, NumberStepper, and multi-tag ChipsInput."
        badge="Form Primitives"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="demo-title">Scene Heading</Label>
              <Input id="demo-title" defaultValue="INT. OBSERVATORY — MIDNIGHT" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="demo-notes">Director Notes</Label>
              <Textarea
                id="demo-notes"
                rows={3}
                defaultValue="Slow dolly push through rain-streaked glass toward the brass telescope."
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Project Mode</Label>
                <Select value={selectVal} onValueChange={setSelectVal}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="script">Screenplay</SelectItem>
                    <SelectItem value="cinema">Cinema Studio</SelectItem>
                    <SelectItem value="novel">Novel</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Frame Rate</Label>
                <DropdownSelect value={dropdownVal}>
                  {['24 fps (Cinema)', '30 fps (Broadcast)', '60 fps (High Motion)'].map((opt) => (
                    <DropdownMenuItem key={opt} onClick={() => setDropdownVal(opt)}>
                      {opt}
                    </DropdownMenuItem>
                  ))}
                </DropdownSelect>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <Label>Shot Count</Label>
              <NumberStepper value={fps} onChange={setFps} min={1} max={120} />
            </div>

            <ChipsInput
              label="Scene Tags"
              value={chips}
              onChange={setChips}
              placeholder="Add tag + Enter..."
            />
          </div>
        </div>
      </DemoFrame>

      {/* Tabs, SegmentedControl, Pagination */}
      <DemoFrame
        title="Navigation, Tabs & Pagination"
        description="Radix Tabs, spring-gliding SegmentedControl, and compound Pagination."
        badge="Tabs · SegmentedControl · Pagination"
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <SegmentedControl
              value={segment}
              onChange={setSegment}
              items={[
                { value: 'script', label: 'Script', icon: Film },
                { value: 'beats', label: 'Beats', icon: Layers, badge: 6 },
                { value: 'shots', label: 'Shots', icon: Clapperboard },
              ]}
            />

            <Tabs defaultValue="outline">
              <TabsList>
                <TabsTrigger value="outline">Outline</TabsTrigger>
                <TabsTrigger value="cast">Cast</TabsTrigger>
                <TabsTrigger value="locations">Locations</TabsTrigger>
              </TabsList>
              <TabsContent value="outline" className="mt-2 rounded-lg border border-hairline bg-ticket-face p-3 text-sm text-muted-foreground">
                Three-act structure with 42 beat cards linked directly to scene headings.
              </TabsContent>
              <TabsContent value="cast" className="mt-2 rounded-lg border border-hairline bg-ticket-face p-3 text-sm text-muted-foreground">
                8 principal roles derived automatically from character dialogue blocks.
              </TabsContent>
              <TabsContent value="locations" className="mt-2 rounded-lg border border-hairline bg-ticket-face p-3 text-sm text-muted-foreground">
                14 unique INT/EXT settings grouped by time of day.
              </TabsContent>
            </Tabs>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-ticket-face p-4">
            <div>
              <SectionTitle>Compound Pagination</SectionTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Controlled page state with shared-border button bar and inline page jump.
              </p>
            </div>
            <Pagination page={page} perPage={10} totalCount={84} setPage={setPage}>
              <Pagination.Info />
              <Pagination.Controls />
            </Pagination>
          </div>
        </div>
      </DemoFrame>

      {/* Loading, Skeleton, Alerts, Toasts, Tooltip & Popover */}
      <div className="grid gap-4 lg:grid-cols-2">
        <DemoFrame
          title="Loading & Skeletons"
          description="Compositor-thread spinner and organic randomized shimmer SkeletonLines."
          badge="Loading · Skeleton"
        >
          <div className="flex items-center gap-5">
            <Loading size="sm" />
            <Loading size="md" />
            <Loading size="lg" />
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <InlineLoading size={14} /> Inline syncing...
            </span>
          </div>
          <div className="mt-5 space-y-2.5">
            <SkeletonLine className="h-4 w-2/5" />
            <SkeletonText lines={3} />
          </div>
        </DemoFrame>

        <DemoFrame
          title="Alerts, Toasts, Tooltips & Popover"
          description="Imperative Alert dialogs, bottom-stacked Toasts, unified Tip tooltips, and Popovers."
          badge="Alert · Toast · Tip · Popover"
        >
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="small"
              onClick={async () => {
                const ok = await Alert.confirm({
                  title: 'Publish Cut?',
                  message: 'Lock *Scene 14* and notify all collaborators?',
                });
                setAlertResult(ok ? 'Confirmed!' : 'Cancelled');
              }}
            >
              Alert.confirm
            </Button>
            <Button
              variant="danger"
              size="small"
              leftIcon={<Trash2 className="size-3.5" />}
              onClick={async () => {
                const ok = await Alert.delete('Take 03', {
                  message: 'Remove *Take 03* from reel permanently?',
                });
                setAlertResult(ok ? 'Deleted!' : 'Kept');
              }}
            >
              Alert.delete
            </Button>
            <Button
              variant="outline"
              size="small"
              leftIcon={<Bell className="size-3.5" />}
              onClick={() =>
                pushToast('success', 'Snapshot Saved', 'Synced CRDT checkpoint to cloud.')
              }
            >
              Toast Success
            </Button>
            <Button
              variant="outline"
              size="small"
              onClick={() =>
                pushToast('warning', 'High Traffic', 'Render queue is experiencing brief delay.')
              }
            >
              Toast Warning
            </Button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="font-mono">{alertResult}</span>
            <span className="text-border">·</span>
            <Tip label="Unified Laper tooltip with scale .9 → 1 motion">
              <span className="cursor-help underline decoration-dashed underline-offset-4">
                Hover for Tip
              </span>
            </Tip>
            <span className="text-border">·</span>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="small">
                  Open Popover
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-60 p-3 text-sm">
                <div className="font-semibold text-foreground">Scene Metadata</div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Popover shares the exact menu surface token and pop motion curve.
                </p>
              </PopoverContent>
            </Popover>
          </div>
        </DemoFrame>
      </div>

      {/* Shell Primitives: NavRail, SoftPanel, AppleCard, EmptyState */}
      <DemoFrame
        title="Shell Surfaces: NavRail, SoftPanel, AppleCard & EmptyState"
        description="Editor shell building blocks with fixed-width NavRail, hairline SoftPanel, and generic EmptyState."
        badge="NavRail · SoftPanel · EmptyState"
      >
        <div className="grid gap-4 md:grid-cols-[auto_1fr]">
          <div className="h-64 overflow-hidden rounded-xl border border-hairline bg-window">
            <NavRail
              foot={
                <NavRailButton
                  icon={Settings}
                  label="Settings"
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
                  label="Search"
                  active={railTab === 'search'}
                  onClick={() => setRailTab('search')}
                />
                <NavRailButton
                  icon={FolderOpen}
                  label="Assets"
                  active={railTab === 'assets'}
                  onClick={() => setRailTab('assets')}
                />
              </NavRailGroup>
            </NavRail>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <SoftPanel className="p-4">
              <SectionTitle>SoftPanel</SectionTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Brightest shell plane (<code>bg-panel</code> + <code>border-hairline</code> +{' '}
                <code>rounded-window</code>, zero shadow). Active rail tab:{' '}
                <strong className="text-foreground">{railTab}</strong>.
              </p>
              <AppleCard radius="xl" shadowLevel={2} className="mt-4 p-3">
                <div className="text-xs font-semibold text-foreground">Nested AppleCard</div>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  Squircle card with layered elevation shadow.
                </div>
              </AppleCard>
            </SoftPanel>

            <div className="rounded-xl border border-hairline bg-ticket-face">
              <EmptyState
                size="sm"
                icon={<Inbox className="size-8 text-muted-foreground/70" />}
                title="No dailies uploaded"
                description="Drop camera rolls here to sync them with your shot list."
                action={
                  <Button variant="primary" size="small" leftIcon={<Plus className="size-3.5" />}>
                    Upload Take
                  </Button>
                }
              />
            </div>
          </div>
        </div>
      </DemoFrame>

      <ToastContainer
        toasts={toasts}
        requestCloseToast={requestCloseToast}
        removeToast={removeToast}
      />
    </div>
  );
}
