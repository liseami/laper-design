import { useMemo, useState } from 'react';
import {
  Camera,
  Film,
  FileText,
  Palette,
  Search,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  AvatarGenerator,
  CardEars,
  CommandPalette,
  CommandPaletteTrigger,
  CuteTag,
  EntityChip,
  HoneycombColorPicker,
  Keycap,
  LetterPaper,
  Monogram,
  ReceiptBarcode,
  ReceiptDoubleRule,
  ReceiptFlourish,
  ReceiptHeader,
  ReceiptLine,
  ReceiptPaper,
  ReceiptPlate,
  ReceiptSignature,
  ReceiptTag,
  ReceiptTear,
  RecordsFilterBar,
  RecordsTable,
  RecordsTag,
  SelectionCapsule,
  SelectionCapsuleButton,
  SelectionCapsuleDivider,
  Ticket,
  TicketTool,
  ValuePill,
  WoolEyelet,
  WoolRope,
  useCommandPaletteShortcut,
  type CommandPaletteGroup,
  type ReceiptBarcodeVariant,
  type RecordsColumn,
} from 'laper-design/signature';
import { laperColors } from 'laper-design/tokens';
import { DemoFrame } from '../components/DemoFrame';

interface SceneRecord {
  id: string;
  code: string;
  title: string;
  act: string;
  lead: string;
  leadColor: string;
  status: 'locked' | 'draft' | 'review';
  duration: string;
}

const SCENE_ROWS: SceneRecord[] = [
  { id: '1', code: 'SC-01', title: 'EXT. HARBOR PIER — DAWN', act: 'act-1', lead: 'Elena', leadColor: '#1a4a35', status: 'locked', duration: '02:15' },
  { id: '2', code: 'SC-02', title: 'INT. CLOCKMAKER SHOP — DAY', act: 'act-1', lead: 'Marcus', leadColor: '#1565C0', status: 'locked', duration: '03:40' },
  { id: '3', code: 'SC-03', title: 'INT. TRAMWAY CAR — DUSK', act: 'act-2', lead: 'Elena', leadColor: '#1a4a35', status: 'review', duration: '01:55' },
  { id: '4', code: 'SC-04', title: 'EXT. OBSERVATORY ROOF — NIGHT', act: 'act-2', lead: 'Sora', leadColor: '#E65100', status: 'draft', duration: '04:10' },
  { id: '5', code: 'SC-05', title: 'INT. ARCHIVE VAULT — NIGHT', act: 'act-3', lead: 'Marcus', leadColor: '#1565C0', status: 'review', duration: '03:05' },
];

export function SignatureSection() {
  const [barcodeVariant, setBarcodeVariant] = useState<ReceiptBarcodeVariant>('inked');
  const [keycapColor, setKeycapColor] = useState('#1a4a35');
  const [earFace, setEarFace] = useState('portrait');
  const [pickedColor, setPickedColor] = useState('#1a4a35');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const [lastCommand, setLastCommand] = useState('Press ⌘K or click trigger');

  // RecordsTable state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(() => new Set(['1']));

  useCommandPaletteShortcut(() => setPaletteOpen((v) => !v));

  const paletteGroups = useMemo<CommandPaletteGroup[]>(() => {
    const q = paletteQuery.trim().toLowerCase();
    const all: CommandPaletteGroup[] = [
      {
        key: 'scenes',
        label: 'Scenes',
        items: SCENE_ROWS.map((s) => ({
          key: s.id,
          title: s.title,
          breadcrumbs: [s.code, s.lead],
          icon: <Film className="size-4" />,
          onSelect: () => {
            setLastCommand(`Jumped to ${s.code}: ${s.title}`);
            setPaletteOpen(false);
          },
        })),
      },
      {
        key: 'actions',
        label: 'Studio Actions',
        items: [
          {
            key: 'new-scene',
            title: 'Create New Scene',
            breadcrumbs: ['Editor', 'Screenplay'],
            icon: <Sparkles className="size-4" />,
            onSelect: () => {
              setLastCommand('Action: Create New Scene');
              setPaletteOpen(false);
            },
          },
          {
            key: 'export-pdf',
            title: 'Export Screenplay PDF',
            breadcrumbs: ['File', 'Export'],
            icon: <FileText className="size-4" />,
            onSelect: () => {
              setLastCommand('Action: Export Screenplay PDF');
              setPaletteOpen(false);
            },
          },
        ],
      },
    ];
    if (!q) return all;
    return all
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (i) =>
            i.title.toLowerCase().includes(q) ||
            i.breadcrumbs?.some((b) => b.toLowerCase().includes(q)),
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [paletteQuery]);

  const filteredRows = useMemo(
    () =>
      SCENE_ROWS.filter((r) => (statusFilter === 'all' ? true : r.status === statusFilter)),
    [statusFilter],
  );

  const columns = useMemo<RecordsColumn<SceneRecord>[]>(
    () => [
      {
        key: 'code',
        label: 'Code',
        width: 84,
        sortable: true,
        render: (v) => <span className="font-mono text-xs font-semibold text-primary">{String(v)}</span>,
      },
      {
        key: 'title',
        label: 'Scene Heading',
        sortable: true,
        render: (v) => <span className="font-medium text-foreground">{String(v)}</span>,
      },
      {
        key: 'lead',
        label: 'Lead',
        width: 140,
        render: (_v, row) => <EntityChip name={row.lead} color={row.leadColor} />,
      },
      {
        key: 'status',
        label: 'Status',
        width: 110,
        render: (v) => {
          const s = String(v);
          const tone = s === 'locked' ? 'success' : s === 'review' ? 'warning' : 'neutral';
          return <RecordsTag tone={tone}>{s}</RecordsTag>;
        },
      },
      {
        key: 'duration',
        label: 'Est. Time',
        width: 90,
        align: 'right',
        render: (v) => <span className="font-number text-xs text-muted-foreground">{String(v)}</span>,
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      {/* Receipt & Ticket */}
      <div className="grid gap-6 lg:grid-cols-2">
        <DemoFrame
          title="Receipt Paper System"
          description="True radial-mask cutouts, dashed tear line, deterministic 56-bar code, and calligraphic flourish."
          badge="ReceiptPaper · ReceiptBarcode"
          stageClassName="bg-window flex flex-col items-center gap-4"
          actions={
            <div className="flex items-center gap-1">
              {(['flat', 'inked', 'meter'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setBarcodeVariant(v)}
                  className={`rounded-md px-2 py-0.5 font-mono text-xs ${
                    barcodeVariant === v
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-hairline bg-panel text-muted-foreground'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          }
        >
          <ReceiptPlate className="w-full max-w-xs">
            <ReceiptPaper host="window">
              <ReceiptHeader title="LAPER STUDIO" subtitle="DAILY PRODUCTION CALL SHEET" />
              <ReceiptTear />
              <div className="space-y-1.5 py-2">
                <ReceiptLine label="PRODUCTION" value="MIDNIGHT HARBOR" />
                <ReceiptLine label="DIRECTOR" value="E. VANCE" />
                <ReceiptLine label="REEL / TAKE" value="04 / 12A" />
                <ReceiptDoubleRule />
                <div className="flex items-center justify-between pt-1">
                  <ReceiptTag>LOCKED CUT</ReceiptTag>
                  <span className="font-mono text-xs text-muted-foreground">24 FPS</span>
                </div>
              </div>
              <ReceiptTear />
              <div className="flex flex-col items-center gap-2 pt-2">
                <ReceiptBarcode seed="laper-callsheet-04" variant={barcodeVariant} />
                <div className="flex w-full items-center justify-between pt-1">
                  <ReceiptSignature signedName="E. Vance" note="APPROVED" />
                  <ReceiptFlourish seed="laper-callsheet-04" />
                </div>
              </div>
            </ReceiptPaper>
          </ReceiptPlate>
        </DemoFrame>

        <DemoFrame
          title="Ticket & LetterPaper"
          description="Three-layer etched ticket header with perforated notches + tactile stationery LetterPaper."
          badge="Ticket · LetterPaper"
          stageClassName="bg-window grid gap-4 sm:grid-cols-2"
        >
          <Ticket
            title="SCENES · REEL 01"
            tools={<TicketTool icon={Search} label="Filter scenes" onClick={() => {}} />}
            action={{ label: 'New Scene', onClick: () => {} }}
            className="h-72"
          >
            <div className="space-y-1.5 p-2 text-xs">
              {SCENE_ROWS.slice(0, 4).map((s) => (
                <div
                  key={s.id}
                  className="rounded-lg border border-hairline bg-panel px-2.5 py-2 font-medium text-foreground"
                >
                  <div className="font-mono text-[10px] text-primary">{s.code}</div>
                  <div className="truncate">{s.title}</div>
                </div>
              ))}
            </div>
          </Ticket>

          <LetterPaper
            title="Director's Memo"
            subtitle="Shooting Day 04 · Harbor Pier"
            className="h-72"
          >
            <div className="space-y-2 p-4 text-xs leading-relaxed text-muted-foreground">
              <p>
                Keep camera height at eye level throughout the pier dialogue so the lighthouse beam
                sweeps cleanly behind Elena&apos;s silhouette.
              </p>
              <p>
                Lens kit: 35mm Cooke Panchro, T2.2. Sound roll begins immediately after foghorn cue.
              </p>
            </div>
          </LetterPaper>
        </DemoFrame>
      </div>

      {/* Keycap, CardEars, CuteTag, WoolRope */}
      <DemoFrame
        title="Keycap, CardEars, CuteTag & WoolRope"
        description="Single-hue 4-surface Keycap derivation, folder-tab CardEars with StatusDot, and physical WoolRope."
        badge="Tactile Primitives"
      >
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Keycaps + CuteTag */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Keycap color={keycapColor}>PRO STUDIO</Keycap>
              <Keycap color="#E65100">EARLY ACCESS</Keycap>
              <Keycap color="#1565C0">DIRECTOR</Keycap>
              <Keycap color="#7B1FA2">AI RENDER</Keycap>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {laperColors.slice(0, 10).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setKeycapColor(c.hex)}
                  aria-label={`Set keycap color ${c.name}`}
                  className="size-5 rounded-full ring-1 ring-black/15 transition-transform hover:scale-110"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <CuteTag>SEAT 04</CuteTag>
              <CuteTag>STAGE B</CuteTag>
            </div>
          </div>

          {/* CardEars */}
          <div className="flex flex-col justify-center">
            <CardEars
              activeFace={earFace}
              onSelect={setEarFace}
              doneFaces={new Set(['portrait', 'turnaround'])}
              generatingFaces={new Set(['voice'])}
              faces={[
                { key: 'portrait', label: 'Portrait' },
                { key: 'turnaround', label: 'Turnaround' },
                { key: 'voice', label: 'Voice' },
              ]}
            />
            <div className="rounded-b-xl rounded-tr-xl border border-hairline bg-ticket-face p-4 text-xs text-muted-foreground">
              Active folder face: <strong className="text-foreground">{earFace}</strong>. Notice the
              embedded live StatusDot indicators in each tab ear.
            </div>
          </div>

          {/* WoolRope + WoolEyelet */}
          <div className="relative flex h-32 items-center justify-between overflow-hidden rounded-xl border border-hairline bg-ticket-face px-8">
            <WoolEyelet />
            <svg className="pointer-events-none absolute inset-0 size-full">
              <WoolRope a={{ x: 42, y: 64 }} b={{ x: 240, y: 64 }} />
            </svg>
            <WoolEyelet />
          </div>
        </div>
      </DemoFrame>

      {/* HoneycombColorPicker, EntityChip, AvatarGenerator, ValuePill */}
      <DemoFrame
        title="Color Picker, Entities, Porthole Avatars & ValuePills"
        description="Interactive 37-color HoneycombColorPicker, deterministic EntityChip/Monogram, superellipse AvatarGenerator, and ValuePill tones."
        badge="Entity · Avatar · Color"
      >
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-2">
            <div className="text-xs font-medium text-muted-foreground">HoneycombColorPicker</div>
            <HoneycombColorPicker selectedColor={pickedColor} onChange={setPickedColor} />
          </div>

          <div className="space-y-3">
            <div className="text-xs font-medium text-muted-foreground">EntityChip &amp; Monogram</div>
            <div className="flex flex-wrap items-center gap-2">
              <EntityChip name="Elena Vance" color={pickedColor} />
              <EntityChip name="Clockmaker" />
              <EntityChip name="Harbor Pier" />
              <Monogram color="#E65100">A</Monogram>
            </div>

            <div className="pt-2 text-xs font-medium text-muted-foreground">ValuePill Tones</div>
            <div className="flex flex-wrap items-center gap-1.5">
              <ValuePill tone="neutral">Neutral</ValuePill>
              <ValuePill tone="primary">Primary</ValuePill>
              <ValuePill tone="success">Synced</ValuePill>
              <ValuePill tone="warning">Pending</ValuePill>
              <ValuePill tone="danger">Blocked</ValuePill>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-medium text-muted-foreground">
              AvatarGenerator (Porthole Superellipse)
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <AvatarGenerator userProfile={{ id: 'u1', nickname: 'Elena Vance' }} size={40} />
              <AvatarGenerator userProfile={{ id: 'u2', nickname: 'Marcus Chen' }} size={40} />
              <AvatarGenerator userProfile={{ id: 'u3', nickname: 'Sora Sato' }} size={40} />
              <AvatarGenerator vacant size={40} />
            </div>
          </div>
        </div>
      </DemoFrame>

      {/* CommandPalette & SelectionCapsule */}
      <div className="grid gap-4 lg:grid-cols-2">
        <DemoFrame
          title="Command Palette (⌘K)"
          description="Keyboard-navigable modal search with breadcrumbs and highlighted matches."
          badge="CommandPalette"
        >
          <div className="space-y-3">
            <CommandPaletteTrigger
              placeholder="Search scenes & studio commands..."
              onClick={() => setPaletteOpen(true)}
            />
            <div className="text-xs text-muted-foreground">
              Last action: <span className="font-mono text-foreground">{lastCommand}</span>
            </div>
          </div>
          <CommandPalette
            open={paletteOpen}
            onOpenChange={setPaletteOpen}
            query={paletteQuery}
            onQueryChange={setPaletteQuery}
            groups={paletteGroups}
          />
        </DemoFrame>

        <DemoFrame
          title="Selection Capsule"
          description="Floating pill toolbar with Houdini conic-gradient marquee rim that melts away on pointer hover."
          badge="SelectionCapsule"
          stageClassName="flex items-center justify-center py-8"
        >
          <SelectionCapsule>
            <SelectionCapsuleButton icon={Wand2} onClick={() => setLastCommand('Capsule: Rewrite')}>
              Rewrite
            </SelectionCapsuleButton>
            <SelectionCapsuleDivider />
            <SelectionCapsuleButton icon={Camera} onClick={() => setLastCommand('Capsule: Shot')}>
              Shot Breakdown
            </SelectionCapsuleButton>
            <SelectionCapsuleDivider />
            <SelectionCapsuleButton icon={Palette} onClick={() => setLastCommand('Capsule: Tone')}>
              Tone
            </SelectionCapsuleButton>
          </SelectionCapsule>
        </DemoFrame>
      </div>

      {/* RecordsTable */}
      <DemoFrame
        title="RecordsTable"
        description="Powered by @tanstack/react-table with filter chips, search highlighting, row selection, and act grouping."
        badge="RecordsTable"
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <RecordsFilterBar
              filters={[
                { id: 'all', label: 'All Scenes', count: SCENE_ROWS.length },
                { id: 'locked', label: 'Locked', count: 2 },
                { id: 'review', label: 'In Review', count: 2 },
                { id: 'draft', label: 'Draft', count: 1 },
              ]}
              value={statusFilter}
              onChange={setStatusFilter}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search scenes..."
              className="glow-input h-8 w-52 rounded-lg border border-border bg-input px-2.5 text-xs text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <RecordsTable<SceneRecord>
            data={filteredRows}
            columns={columns}
            getRowId={(r) => r.id}
            searchValue={search}
            selectedIds={selectedIds}
            onSelectedIdsChange={setSelectedIds}
            groupBy={{
              key: 'act',
              groups: [
                { id: 'act-1', name: 'Act I — Setup', color: '#1a4a35' },
                { id: 'act-2', name: 'Act II — Confrontation', color: '#1565C0' },
                { id: 'act-3', name: 'Act III — Resolution', color: '#E65100' },
              ],
            }}
            renderSelectionBar={({ selectedIds: sel, clear }) => (
              <div className="flex items-center gap-3 text-xs">
                <span className="font-medium">{sel.size} selected</span>
                <button
                  type="button"
                  onClick={clear}
                  className="rounded-md bg-muted px-2 py-0.5 text-foreground hover:bg-hover"
                >
                  Clear
                </button>
              </div>
            )}
          />
        </div>
      </DemoFrame>
    </div>
  );
}
