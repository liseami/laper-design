import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Clapperboard,
  Feather,
  Film,
  FileText,
  Palette,
  Pin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Wand2,
  Zap,
} from 'lucide-react';
import {
  A4BindingRail,
  A4PaperStack,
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
  ReceiptCaption,
  ReceiptChangelogCard,
  ReceiptDoubleRule,
  ReceiptFaint,
  ReceiptHeader,
  ReceiptLine,
  ReceiptPaper,
  ReceiptPlate,
  ReceiptSection,
  ReceiptSignature,
  ReceiptSignedStub,
  ReceiptSpaced,
  ReceiptTag,
  ReceiptTear,
  RecordsFilterBar,
  RecordsTable,
  RecordsTag,
  SelectionCapsule,
  SelectionCapsuleButton,
  SelectionCapsuleDivider,
  TableOfContents,
  Ticket,
  TicketTool,
  ValuePill,
  WoolEyelet,
  WoolRope,
  receiptSerial,
  type CommandPaletteGroup,
  type ReceiptBarcodeVariant,
  type RecordsColumn,
  type RecordsFilter,
} from 'laper-design/signature';
import { Button, Input, SegmentedControl, Toggle } from 'laper-design/primitives';
import { laperColors } from 'laper-design/tokens';
import { SectionHeader, Specimen } from '../components/Specimen';
import { reactBitsCredit } from '../credits';
import { ElectricBorder } from '../vendor/react-bits';

const TACTILE_CREDITS = [reactBitsCredit('Electric Border', 'animations/electric-border')] as const;

/* ═══════════════════════════════════════════════════════════════════════════
 * Cinema Domain Fixtures
 * ═══════════════════════════════════════════════════════════════════════════ */

interface SceneRecord {
  id: string;
  code: string;
  title: string;
  cast: string;
  castColor: string;
  status: 'locked' | 'review' | 'draft';
  duration: string;
}

const INITIAL_SCENES: SceneRecord[] = [
  { id: '1', code: 'SC-01', title: 'EXT. HARBOR PIER — DAWN', cast: 'Elena Vance', castColor: 'var(--primary)', status: 'locked', duration: '02:15' },
  { id: '2', code: 'SC-02', title: 'INT. CLOCKMAKER SHOP — DAY', cast: 'Marcus Chen', castColor: '#1565C0', status: 'locked', duration: '03:40' },
  { id: '3', code: 'SC-03', title: 'INT. RAINY DINER — NIGHT', cast: 'Elena Vance', castColor: 'var(--primary)', status: 'review', duration: '02:50' },
  { id: '4', code: 'SC-04', title: 'EXT. OBSERVATORY ROOF — NIGHT', cast: 'Sora Sato', castColor: '#E65100', status: 'draft', duration: '04:10' },
  { id: '5', code: 'SC-05', title: 'INT. ARCHIVE VAULT — NIGHT', cast: 'Marcus Chen', castColor: '#1565C0', status: 'review', duration: '03:05' },
  { id: '6', code: 'SC-06', title: 'EXT. FERRY TERMINAL — DAWN', cast: 'Elena Vance', castColor: 'var(--primary)', status: 'locked', duration: '01:45' },
];

const KEYCAP_PRESETS = ['⌘K', '⇧⏎', 'ESC', 'SPACE', 'PRO STUDIO', 'LOCKED CUT'] as const;

const CARD_EARS_CONTENT: Record<string, { role: string; summary: string; tags: string[] }> = {
  character: {
    role: 'Protagonist · Archival Horologist',
    summary:
      'Elena speaks in clipped technical phrasing to mask her grief. Carries her father’s brass chronometer across Acts I–III.',
    tags: ['48 Scenes', 'Arc: Skeptic → Witness', 'Voice: Contralto'],
  },
  wardrobe: {
    role: 'Costume Continuity · Rain Sequence',
    summary:
      'Waxed slate-green trench coat, tortoiseshell spectacles, oil-stained leather satchel. Collar pinned high for harbor wind takes.',
    tags: ['3 Hero Coats', 'Wet-Down Double', 'Continuity Locked'],
  },
  notes: {
    role: 'Director’s Live Blocking Notes',
    summary:
      'Generating eye-line diagram for the diner counter mirror shot — keep camera slightly below eye level until the ledger reveal.',
    tags: ['35mm Cooke', 'T2.2', 'AI Blocking Draft'],
  },
};

const CORD_SWATCHES = [
  { id: 'linen', label: 'Classic Linen', stroke: '#c7c7cd' },
  { id: 'green', label: 'Theme Primary', stroke: 'var(--primary)' },
  { id: 'crimson', label: 'Crimson Clue', stroke: '#b91c1c' },
] as const;

const RECEIPT_CODE = `import {
  ReceiptPlate, ReceiptPaper, ReceiptHeader, ReceiptSpaced,
  ReceiptTear, ReceiptSection, ReceiptLine, ReceiptDoubleRule,
  ReceiptTag, ReceiptBarcode, ReceiptSignedStub, ReceiptChangelogCard,
} from 'laper-design/signature';

<ReceiptPlate>
  <ReceiptPaper surface="paper" host="card">
    <ReceiptHeader align="center" title={<ReceiptSpaced centered>CALL SHEET</ReceiptSpaced>} />
    <ReceiptTear />
    <ReceiptSection>
      <ReceiptLine label="PRODUCTION" value="MIDNIGHT HARBOR" strong />
      <ReceiptLine label="DIRECTOR" value="E. VANCE" />
      <ReceiptDoubleRule />
      <ReceiptTag tone="primary">LOCKED CUT</ReceiptTag>
    </ReceiptSection>
    <ReceiptTear />
    <ReceiptSection compact>
      <ReceiptSignedStub seed="callsheet-04" caption="#0412 · REEL 04" label="APPROVED" signer="E. Vance" />
    </ReceiptSection>
  </ReceiptPaper>
</ReceiptPlate>`;

const TICKET_CODE = `import { Ticket, TicketTool } from 'laper-design/signature';

<Ticket
  headSize="brand"
  title="LAPER STUDIO"
  tools={<TicketTool icon={Search} label="Filter scenes" onClick={toggleFilter} />}
  action={{ label: 'New Scene', onClick: addScene }}
  className="h-[340px]"
>
  {scenes.map((scene) => (
    <button key={scene.id}>{scene.title}</button>
  ))}
</Ticket>`;

const KEYCAP_CODE = `import { Keycap, CuteTag } from 'laper-design/signature';

// Single CSS color derives 4 surfaces: top fill, bottom fill, bevel rim & ink
<Keycap color="#1a4a35">⌘K</Keycap>
<Keycap color="#E65100">⇧⏎</Keycap>
<CuteTag>STAGE B</CuteTag>`;

const TACTILE_CODE = `import { CardEars, WoolRope, WoolEyelet, LetterPaper, A4PaperStack } from 'laper-design/signature';
// ElectricBorder is a React Bits demo (playground-only, not in the npm package)

// Match CardEars body with bg-background + border-border/50 for seamless concave fillets
<CardEars activeFace={face} onSelect={setFace} doneFaces={done} faces={faces} />
<div className="rounded-b-xl rounded-tr-xl border border-border/50 bg-background p-4">...</div>`;

const ENTITIES_CODE = `import { HoneycombColorPicker, EntityChip, Monogram, AvatarGenerator, ValuePill, SelectionCapsule } from 'laper-design/signature';

<HoneycombColorPicker selectedColor={color} onChange={setColor} />
<EntityChip name="Elena Vance" color={color} />
<AvatarGenerator userProfile={{ id: 'elena', nickname: 'Elena Vance' }} size={48} />
<ValuePill tone="success">Picture Lock</ValuePill>`;

const RECORDS_CODE = `import { RecordsTable, RecordsFilterBar, RecordsTag } from 'laper-design/signature';

<div className="h-96 overflow-hidden rounded-xl ring-1 ring-hairline">
  <RecordsTable
    data={rows}
    columns={columns}
    getRowId={(r) => r.id}
    searchValue={search}
    onCellEdit={handleCellEdit}
    toolbar={<Input value={search} onChange={(e) => setSearch(e.target.value)} />}
    filterBar={<RecordsFilterBar filters={filters} value={status} onChange={setStatus} />}
  />
</div>`;

/* ═══════════════════════════════════════════════════════════════════════════
 * Section
 * ═══════════════════════════════════════════════════════════════════════════ */

export function SignatureSection() {
  // 01 Receipt System
  const [barcodeVariant, setBarcodeVariant] = useState<ReceiptBarcodeVariant>('inked');
  const [receiptSeed, setReceiptSeed] = useState('midnight-harbor-04');

  // 02 Etched Ticket
  const [ticketScenes, setTicketScenes] = useState(INITIAL_SCENES.slice(0, 5));
  const [activeTicketId, setActiveTicketId] = useState('1');
  const [ticketFilterOnlyLocked, setTicketFilterOnlyLocked] = useState(false);
  const [ticketSortAsc, setTicketSortAsc] = useState(true);
  const [ticketLog, setTicketLog] = useState('Select a scene or trigger a TicketTool action');

  const visibleTicketScenes = useMemo(() => {
    const base = ticketFilterOnlyLocked
      ? ticketScenes.filter((s) => s.status === 'locked')
      : [...ticketScenes];
    return ticketSortAsc ? base : [...base].reverse();
  }, [ticketScenes, ticketFilterOnlyLocked, ticketSortAsc]);

  const activeTicketScene =
    ticketScenes.find((s) => s.id === activeTicketId) ?? ticketScenes[0];

  // 03 Keycap Workbench
  const [keycapColor, setKeycapColor] = useState('#1a4a35');
  const [keycapLabel, setKeycapLabel] = useState<string>('⌘K');

  // 04 CardEars + WoolRope + ElectricBorder
  const [earFace, setEarFace] = useState('character');
  const [ropeDraped, setRopeDraped] = useState(true);
  const [cordColorId, setCordColorId] = useState<'linen' | 'green' | 'crimson'>('green');
  const [electricActive, setElectricActive] = useState(true);
  const [electricColor, setElectricColor] = useState('var(--primary)');

  // Measured responsive coordinates for WoolRope
  const boardRef = useRef<HTMLDivElement | null>(null);
  const leftPinRef = useRef<HTMLSpanElement | null>(null);
  const midPinRef = useRef<HTMLSpanElement | null>(null);
  const rightPinRef = useRef<HTMLSpanElement | null>(null);
  const [ropePoints, setRopePoints] = useState({
    a: { x: 80, y: 40 },
    mid: { x: 200, y: 88 },
    b: { x: 320, y: 40 },
  });

  const measurePins = useCallback(() => {
    const board = boardRef.current;
    const left = leftPinRef.current;
    const mid = midPinRef.current;
    const right = rightPinRef.current;
    if (!board || !left || !right) return;
    const br = board.getBoundingClientRect();
    const centerOf = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return {
        x: Math.round(r.left - br.left + r.width / 2),
        y: Math.round(r.top - br.top + r.height / 2),
      };
    };
    const a = centerOf(left);
    const b = centerOf(right);
    const m = mid ? centerOf(mid) : { x: Math.round((a.x + b.x) / 2), y: Math.round((a.y + b.y) / 2 + 28) };
    setRopePoints({ a, mid: m, b });
  }, []);

  useEffect(() => {
    measurePins();
    const board = boardRef.current;
    if (!board || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => measurePins());
    ro.observe(board);
    return () => ro.disconnect();
  }, [measurePins, ropeDraped]);

  // 05 Entities & Avatars & SelectionCapsule
  const [pickedColor, setPickedColor] = useState('#1a4a35');
  const [avatarSeedName, setAvatarSeedName] = useState('Elena Vance');
  const [capsuleAction, setCapsuleAction] = useState('Click any floating capsule tool');

  // 06 RecordsTable, CommandPalette & TableOfContents
  const [rows, setRows] = useState<SceneRecord[]>(INITIAL_SCENES);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [groupByStatus, setGroupByStatus] = useState(true);
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(() => new Set(['1']));
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const [lastPaletteAction, setLastPaletteAction] = useState('Click the trigger below to open specimen palette');
  const [activeToc, setActiveToc] = useState('act-1-opening');

  const filters = useMemo<RecordsFilter[]>(
    () => [
      { id: 'all', label: 'All Scenes', count: rows.length },
      { id: 'locked', label: 'Locked', count: rows.filter((r) => r.status === 'locked').length, tone: 'success' },
      { id: 'review', label: 'In Review', count: rows.filter((r) => r.status === 'review').length, tone: 'warning' },
      { id: 'draft', label: 'Draft', count: rows.filter((r) => r.status === 'draft').length, tone: 'neutral' },
    ],
    [rows],
  );

  const filteredRows = useMemo(
    () => (statusFilter === 'all' ? rows : rows.filter((r) => r.status === statusFilter)),
    [rows, statusFilter],
  );

  const columns = useMemo<RecordsColumn<SceneRecord>[]>(
    () => [
      {
        key: 'code',
        label: 'Scene #',
        width: 84,
        sortable: true,
        alwaysVisible: true,
        render: (v) => <span className="font-mono text-xs font-semibold text-primary">{String(v)}</span>,
      },
      {
        key: 'title',
        label: 'Scene Heading',
        sortable: true,
        alwaysVisible: true,
        meta: { editable: true },
        render: (v) => <span className="font-medium text-foreground">{String(v)}</span>,
      },
      {
        key: 'cast',
        label: 'Lead Cast',
        width: 152,
        sortable: true,
        render: (_v, row) => <EntityChip name={row.cast} color={row.castColor} />,
      },
      {
        key: 'status',
        label: 'Status',
        width: 108,
        sortable: true,
        render: (v) => {
          const s = String(v);
          const tone = s === 'locked' ? 'success' : s === 'review' ? 'warning' : 'neutral';
          return <RecordsTag tone={tone}>{s}</RecordsTag>;
        },
      },
      {
        key: 'duration',
        label: 'Duration',
        width: 92,
        align: 'right',
        sortable: true,
        meta: { editable: true },
        render: (v) => <span className="font-mono text-xs tabular-nums text-muted-foreground">{String(v)}</span>,
      },
    ],
    [],
  );

  const handleCellEdit = useCallback((rowId: string, columnId: string, value: string) => {
    setRows((prev) => prev.map((row) => (row.id === rowId ? { ...row, [columnId]: value } : row)));
  }, []);

  const paletteGroups = useMemo<CommandPaletteGroup[]>(() => {
    const q = paletteQuery.trim().toLowerCase();
    const all: CommandPaletteGroup[] = [
      {
        key: 'scenes',
        label: 'Midnight Harbor · Scenes',
        items: rows.map((s) => ({
          key: s.id,
          title: s.title,
          breadcrumbs: [s.code, s.cast],
          icon: <Film className="size-4" />,
          onSelect: () => {
            setLastPaletteAction(`Jumped to ${s.code} · ${s.title}`);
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
            title: 'Insert New Scene Heading',
            breadcrumbs: ['Editor', 'Screenplay'],
            icon: <Sparkles className="size-4" />,
            onSelect: () => {
              setLastPaletteAction('Action: Insert New Scene Heading');
              setPaletteOpen(false);
            },
          },
          {
            key: 'export-pdf',
            title: 'Export Shooting Draft PDF',
            breadcrumbs: ['File', 'Export'],
            icon: <FileText className="size-4" />,
            onSelect: () => {
              setLastPaletteAction('Action: Export Shooting Draft PDF');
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
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.breadcrumbs?.some((b) => b.toLowerCase().includes(q)),
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [paletteQuery, rows]);

  const activeCord = CORD_SWATCHES.find((c) => c.id === cordColorId) ?? CORD_SWATCHES[1];
  const activeEarData = CARD_EARS_CONTENT[earFace] ?? CARD_EARS_CONTENT.character;

  return (
    <div className="space-y-12">
      <SectionHeader
        eyebrow="06 · SIGNATURE CRAFT"
        title="Signature Components"
        description="Laper's tactile cinema stationery: radial-mask receipts, etched tickets, single-hue keycaps, seamless folder tabs, wool-rope boards, and studio data tables."
        importPath="laper-design/signature"
        stats={[
          { label: 'Signatures', value: '18' },
          { label: 'Notch Mask', value: 'True Alpha' },
          { label: 'Table Engine', value: 'TanStack v8' },
        ]}
      />

      {/* ━━━ 01 · Receipt Paper System (Striped Surface Transparency Proof) ━━━ */}
      <Specimen
        id="signature-receipt"
        index="01"
        title="Receipt Paper System"
        subtitle="True radial-mask transparent cutouts, dashed tear lines, deterministic 56-bar inked codes, signed flourish stubs, and changelog releases."
        importPath="laper-design/signature"
        surface="striped"
        code={RECEIPT_CODE}
        controls={
          <div className="flex flex-wrap items-center gap-2">
            <Input
              value={receiptSeed}
              onChange={(e) => setReceiptSeed(e.target.value)}
              aria-label="Receipt barcode seed"
              placeholder="Barcode seed…"
              className="h-7 w-40 rounded-lg px-2.5 font-mono text-xs"
            />
            <SegmentedControl
              value={barcodeVariant}
              onChange={(v) => setBarcodeVariant(v as ReceiptBarcodeVariant)}
              items={[
                { value: 'flat', label: 'flat' },
                { value: 'inked', label: 'inked' },
                { value: 'meter', label: 'meter' },
              ]}
            />
          </div>
        }
      >
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* 1. Production Call Sheet */}
          <div className="flex flex-col items-center gap-2">
            <ReceiptCaption>01 · Production Call Sheet (ReceiptSignedStub)</ReceiptCaption>
            <ReceiptPlate className="w-full max-w-[310px]">
              <ReceiptPaper surface="paper" host="card">
                <ReceiptHeader
                  align="center"
                  icon={<Clapperboard className="size-4 text-primary" />}
                  title={<ReceiptSpaced centered>CALL SHEET</ReceiptSpaced>}
                  metaLeft={`NO. #${receiptSerial(receiptSeed || 'callsheet-04')}`}
                  metaRight="REEL 04"
                />
                <ReceiptTear />
                <ReceiptSection>
                  <ReceiptCaption>UNIT A · PRINCIPAL</ReceiptCaption>
                  <ReceiptLine label="PRODUCTION" value="MIDNIGHT HARBOR" strong />
                  <ReceiptLine label="DIRECTOR" value="E. VANCE" />
                  <ReceiptLine label="CAMERA KIT" value="35MM COOKE" />
                  <ReceiptLine label="CALL TIME" value="05:30 AM" />
                  <ReceiptDoubleRule />
                  <div className="flex items-center justify-between pt-0.5">
                    <ReceiptTag tone="primary">LOCKED CUT</ReceiptTag>
                    <span className="font-mono text-xs text-muted-foreground">24 FPS · SYNC</span>
                  </div>
                </ReceiptSection>
                <ReceiptTear />
                <ReceiptSection compact className="items-center">
                  <div className="w-full">
                    <ReceiptBarcode
                      seed={receiptSeed || 'callsheet-04'}
                      variant={barcodeVariant}
                      tone={barcodeVariant === 'inked' ? 'ink' : 'default'}
                      height={26}
                    />
                  </div>
                  <ReceiptFaint>variant=&quot;{barcodeVariant}&quot; · seed=&quot;{receiptSeed || 'callsheet-04'}&quot;</ReceiptFaint>
                </ReceiptSection>
                <ReceiptTear />
                <ReceiptSection compact>
                  <ReceiptSignedStub
                    seed={receiptSeed || 'callsheet-04'}
                    caption={`#${receiptSerial(receiptSeed || 'callsheet-04')} · DAY 04`}
                    label="APPROVED"
                    signer="E. Vance"
                  />
                </ReceiptSection>
              </ReceiptPaper>
            </ReceiptPlate>
          </div>

          {/* 2. Floating Raised Receipt — True Transparent Notch Proof */}
          <div className="flex flex-col items-center gap-2">
            <ReceiptCaption>02 · Raised Stub (True Radial-Mask Proof)</ReceiptCaption>
            <div className="flex w-full max-w-[310px] flex-col gap-4 pt-2">
              <ReceiptPaper surface="card" raised>
                <ReceiptHeader
                  align="between"
                  compact
                  icon={<Feather className="size-3.5 text-primary" />}
                  title="Rewrite · Subtext Pass"
                  trailing={
                    <span className="font-mono text-xs text-muted-foreground">
                      #{receiptSerial('float-diner')}
                    </span>
                  }
                />
                <ReceiptTear />
                <ReceiptSection compact scrollable className="max-h-36">
                  <p className="m-0 text-xs leading-relaxed text-foreground">
                    Inspect the left and right semicircular notches above: the diagonal stripes pass cleanly through with zero white halo, and <code className="font-mono text-primary">filter: drop-shadow</code> hugs the cut contour.
                  </p>
                  <p className="m-0 text-xs leading-relaxed text-muted-foreground">
                    When copy exceeds max-height, ReceiptPaper automatically mounts feathered top/bottom scroll-edge fades that dissolve at the bounds.
                  </p>
                  <p className="m-0 text-xs leading-relaxed text-muted-foreground">
                    INT. RAINY DINER — NIGHT: Elena sets the brass chronometer beside the untouched saucer without looking up.
                  </p>
                </ReceiptSection>
                <ReceiptTear />
                <ReceiptSection compact>
                  <ReceiptSignature
                    signedName="M. Chen"
                    note="D.O.P. Sign-off"
                    action={<ReceiptTag tone="solid">APPLY</ReceiptTag>}
                  />
                </ReceiptSection>
              </ReceiptPaper>
              <p className="text-center text-xs text-muted-foreground">
                Scroll the raised card body to preview automatic edge-fade masks.
              </p>
            </div>
          </div>

          {/* 3. Live ReceiptChangelogCard */}
          <div className="flex flex-col items-center gap-2">
            <ReceiptCaption>03 · Release Ticket (ReceiptChangelogCard)</ReceiptCaption>
            <ReceiptPlate className="w-full max-w-[310px]">
              <ReceiptChangelogCard
                version="2.4.0"
                date="2026-11-27"
                current
                currentLabel="Current"
                surface="paper"
                host="card"
                showBarcode
                groups={[
                  {
                    kind: 'new',
                    label: 'Added',
                    items: [
                      'True radial-mask transparent receipt notches with contour drop-shadow',
                      'Inked green barcodes & deterministic calligraphic flourish stubs',
                    ],
                  },
                  {
                    kind: 'improved',
                    label: 'Refined',
                    items: [
                      'Adaptive Bayer dither-kit palette invalidation on theme switches',
                    ],
                  },
                  {
                    kind: 'fixed',
                    label: 'Fixed',
                    items: [
                      'LetterPaper binder punch clearance & CardEars concave fillet seam',
                    ],
                  },
                ]}
              />
            </ReceiptPlate>
          </div>
        </div>
      </Specimen>

      {/* ━━━ 02 · Etched Ticket & TicketTool ━━━ */}
      <Specimen
        id="signature-ticket"
        index="02"
        title="Etched Ticket & TicketTool"
        subtitle="Three-layer etched header with perforated notches, interactive TicketTool actions, scrollable edge-fade body, and pinned action stub."
        importPath="laper-design/signature"
        surface="window"
        code={TICKET_CODE}
      >
        <div className="grid items-start gap-6 md:grid-cols-[276px_1fr]">
          <Ticket
            headSize="brand"
            title="REEL 04 · SCENES"
            tools={
              <>
                <TicketTool
                  icon={Search}
                  label={ticketFilterOnlyLocked ? 'Show all scenes' : 'Filter locked only'}
                  active={ticketFilterOnlyLocked}
                  onClick={() => {
                    setTicketFilterOnlyLocked((v) => {
                      const next = !v;
                      setTicketLog(next ? 'Filter active: Locked scenes only' : 'Filter cleared: Showing all scenes');
                      return next;
                    });
                  }}
                />
                <TicketTool
                  icon={SlidersHorizontal}
                  label="Reverse scene order"
                  active={!ticketSortAsc}
                  onClick={() => {
                    setTicketSortAsc((v) => {
                      const next = !v;
                      setTicketLog(next ? 'Sorted ascending (SC-01 → SC-06)' : 'Sorted descending (reverse reel)');
                      return next;
                    });
                  }}
                />
              </>
            }
            action={{
              label: 'New Scene',
              onClick: () => {
                const nextNum = ticketScenes.length + 1;
                const code = `SC-0${nextNum}`;
                const added: SceneRecord = {
                  id: String(Date.now()),
                  code,
                  title: `INT. PROJECTION BOOTH — NIGHT (${nextNum})`,
                  cast: 'Elena Vance',
                  castColor: 'var(--primary)',
                  status: 'draft',
                  duration: '01:30',
                };
                setTicketScenes((prev) => [...prev, added]);
                setActiveTicketId(added.id);
                setTicketLog(`Created ${code} and appended to Reel 04`);
              },
            }}
            className="h-[348px] w-full"
          >
            <div className="flex flex-col gap-1.5 p-2.5">
              {visibleTicketScenes.map((scene) => {
                const isSelected = scene.id === activeTicketScene?.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => {
                      setActiveTicketId(scene.id);
                      setTicketLog(`Focused ${scene.code} — ${scene.title}`);
                    }}
                    className={`w-full rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      isSelected
                        ? 'border-primary/40 bg-sidebar-selected text-foreground'
                        : 'border-hairline bg-panel text-foreground/85 hover:bg-hover'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold text-primary">{scene.code}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">{scene.duration}</span>
                    </div>
                    <div className="mt-0.5 truncate text-xs font-medium">{scene.title}</div>
                  </button>
                );
              })}
            </div>
          </Ticket>

          <div className="flex h-full flex-col justify-between gap-5 rounded-2xl border border-hairline bg-panel p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                  Selected Ticket Inspector
                </span>
                {activeTicketScene && (
                  <ValuePill
                    tone={
                      activeTicketScene.status === 'locked'
                        ? 'success'
                        : activeTicketScene.status === 'review'
                          ? 'warning'
                          : 'neutral'
                    }
                  >
                    {activeTicketScene.status}
                  </ValuePill>
                )}
              </div>

              {activeTicketScene && (
                <div className="space-y-2">
                  <div className="font-mono text-xs text-muted-foreground">{activeTicketScene.code}</div>
                  <h4 className="text-lg font-semibold tracking-tight text-foreground">
                    {activeTicketScene.title}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <EntityChip name={activeTicketScene.cast} color={activeTicketScene.castColor} />
                    <ValuePill tone="neutral">Est. {activeTicketScene.duration}</ValuePill>
                  </div>
                </div>
              )}

              <p className="text-xs leading-relaxed text-muted-foreground">
                The <code className="font-mono text-foreground">Ticket</code> shell powers Laper’s main workspace sidebar.
                Its etched top band, perforated tear notches, and bottom action stub remain anchored while scenes scroll smoothly between edge fades.
              </p>
            </div>

            <div className="rounded-xl border border-hairline bg-background px-3.5 py-2.5 font-mono text-xs text-muted-foreground">
              Last event: <span className="text-foreground">{ticketLog}</span>
            </div>
          </div>
        </div>
      </Specimen>

      {/* ━━━ 03 · Tactile Keycap & CuteTag Derivation Workbench ━━━ */}
      <Specimen
        id="signature-keycap"
        index="03"
        title="Tactile Keycap & CuteTag Workbench"
        subtitle="Pass any single hue to Keycap and watch all four mechanical surfaces — top fill, bottom fill, bevel rim, and ink — derive automatically via color-mix()."
        importPath="laper-design/signature"
        surface="panel"
        code={KEYCAP_CODE}
      >
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-5">
            {/* Live Preview Deck */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-hairline bg-background p-5">
              <div className="flex flex-wrap items-center gap-3">
                <div className="scale-[1.45] origin-left pr-6">
                  <Keycap color={keycapColor}>{keycapLabel}</Keycap>
                </div>
                <Keycap color={keycapColor}>DIRECTOR</Keycap>
                <Keycap color="#E65100">EARLY ACCESS</Keycap>
                <Keycap color="#1565C0">24 FPS</Keycap>
                <Keycap color="#7B1FA2">AI RENDER</Keycap>
              </div>
              <span className="font-mono text-xs text-muted-foreground">{keycapColor.toUpperCase()}</span>
            </div>

            {/* Preset shortcut chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-medium text-muted-foreground">Shortcut:</span>
              {KEYCAP_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setKeycapLabel(preset)}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors ${
                    keycapLabel === preset
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-hairline bg-background text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            {/* All 37 Laper Colors picker */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-muted-foreground">
                37-Color Laper Perceptual Palette
              </div>
              <div className="flex flex-wrap gap-1.5">
                {laperColors.map((c) => {
                  const selected = c.hex.toLowerCase() === keycapColor.toLowerCase();
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setKeycapColor(c.hex)}
                      title={`${c.name} (${c.hex})`}
                      aria-label={`Select ${c.name}`}
                      className={`size-5 rounded-full transition-transform hover:scale-115 ${
                        selected ? 'scale-115 ring-2 ring-foreground ring-offset-2 ring-offset-panel' : 'ring-1 ring-black/15'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4-Surface Derivation Readout + CuteTag */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-background p-4">
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Live 4-Surface Derivation
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { name: 'Top Face', formula: '6% hue + background', bg: `color-mix(in srgb, ${keycapColor} 6%, var(--background))` },
                  { name: 'Lower Face', formula: '8% hue + muted', bg: `color-mix(in srgb, ${keycapColor} 8%, var(--muted))` },
                  { name: 'Bottom Bevel', formula: '34% hue + border', bg: `color-mix(in srgb, ${keycapColor} 34%, var(--border))` },
                  { name: 'Derived Ink', formula: '56% hue + muted-fg', bg: `color-mix(in srgb, ${keycapColor} 56%, var(--muted-foreground))` },
                ].map((s) => (
                  <div key={s.name} className="flex items-center gap-2.5 rounded-lg border border-hairline p-2">
                    <span
                      className="size-7 shrink-0 rounded-md border border-hairline"
                      style={{ background: s.bg }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-medium text-foreground">{s.name}</div>
                      <div className="truncate font-mono text-[10px] text-muted-foreground">{s.formula}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-hairline pt-3">
              <div className="mb-2 text-xs font-medium text-muted-foreground">CuteTag Studio Rack</div>
              <div className="flex flex-wrap items-center gap-2">
                <CuteTag>STAGE B</CuteTag>
                <CuteTag>SEAT 04</CuteTag>
                <CuteTag>35MM</CuteTag>
                <CuteTag>REEL 02</CuteTag>
                <CuteTag>DOLBY</CuteTag>
              </div>
            </div>
          </div>
        </div>
      </Specimen>

      {/* ━━━ 04 · CardEars, WoolRope, LetterPaper, A4PaperStack & ElectricBorder ━━━ */}
      <Specimen
        id="signature-paper-tactile"
        index="04"
        title="CardEars, WoolRope, LetterPaper & Paper Craft"
        subtitle="Seamless concave-fillet folder tabs, responsive ResizeObserver WoolRope boards, standalone LetterPaper stationery, A4PaperStack, and ElectricBorder."
        importPath="laper-design/signature"
        surface="window"
        code={TACTILE_CODE}
        credits={TACTILE_CREDITS}
      >
        <div className="grid gap-6 lg:grid-cols-2">
          {/* 1. CardEars — seamless bg-background body */}
          <div className="flex flex-col">
            <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">CardEars · Seamless Concave Fillets</span>
              <span className="font-mono">bg-background + border-border/50</span>
            </div>
            <CardEars
              activeFace={earFace}
              onSelect={setEarFace}
              doneFaces={new Set(['character', 'wardrobe'])}
              generatingFaces={new Set(['notes'])}
              faces={[
                { key: 'character', label: 'Character' },
                { key: 'wardrobe', label: 'Wardrobe' },
                { key: 'notes', label: 'Notes' },
              ]}
            />
            <div className="flex-1 rounded-b-xl border border-border/50 bg-background p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-primary">
                {activeEarData.role}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {activeEarData.summary}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {activeEarData.tags.map((t) => (
                  <ValuePill key={t} tone="neutral">
                    {t}
                  </ValuePill>
                ))}
              </div>
            </div>
          </div>

          {/* 2. Responsive WoolRope + WoolEyelet Director Board */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-foreground">WoolRope · Responsive Pin Board</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRopeDraped((v) => !v)}
                  className="rounded-md border border-hairline bg-panel px-2 py-0.5 font-mono text-[11px] text-foreground hover:bg-hover"
                >
                  {ropeDraped ? 'Tension: Draped' : 'Tension: Taut'}
                </button>
                <div className="flex items-center gap-1">
                  {CORD_SWATCHES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCordColorId(c.id)}
                      aria-label={c.label}
                      className={`size-4 rounded-full ${
                        cordColorId === c.id ? 'ring-2 ring-foreground ring-offset-1 ring-offset-window' : 'ring-1 ring-black/20'
                      }`}
                      style={{ backgroundColor: c.stroke }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div
              ref={boardRef}
              className="relative flex min-h-[212px] flex-1 items-center justify-between gap-6 overflow-hidden rounded-xl border border-hairline bg-panel p-5"
            >
              {/* Left Director Card */}
              <div className="relative z-10 w-[44%] rounded-xl border border-hairline bg-background p-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold text-primary">SC-01</span>
                  <span ref={leftPinRef} className="relative inline-flex size-[9px] shrink-0 items-center justify-center">
                    <WoolEyelet />
                  </span>
                </div>
                <div className="mt-1.5 text-xs font-semibold text-foreground">Harbor Pier</div>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Elena pockets the brass chronometer.
                </p>
              </div>

              {/* Center Drape Pin (gives realistic sag when draped) */}
              <span
                ref={midPinRef}
                className={`pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 transition-all duration-300 ${
                  ropeDraped ? 'top-[62%] opacity-100' : 'top-[40%] opacity-0'
                }`}
              >
                <span className="relative inline-flex size-[9px] items-center justify-center">
                  <WoolEyelet />
                </span>
              </span>

              {/* Right Director Card */}
              <div className="relative z-10 w-[44%] rounded-xl border border-hairline bg-background p-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <span ref={rightPinRef} className="relative inline-flex size-[9px] shrink-0 items-center justify-center">
                    <WoolEyelet />
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-primary">SC-04</span>
                </div>
                <div className="mt-1.5 text-xs font-semibold text-foreground">Observatory Roof</div>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Same chronometer stops at 03:14.
                </p>
              </div>

              {/* Measured SVG WoolRope overlay */}
              <svg
                className="pointer-events-none absolute inset-0 z-20 size-full"
                style={{ ['--cord-tint' as string]: activeCord.stroke }}
              >
                <style>{`.rope-tinted-${cordColorId} .rope-core { stroke: ${activeCord.stroke}; }`}</style>
                {ropeDraped ? (
                  <>
                    <WoolRope a={ropePoints.a} b={ropePoints.mid} className={`rope-tinted-${cordColorId}`} />
                    <WoolRope a={ropePoints.mid} b={ropePoints.b} className={`rope-tinted-${cordColorId}`} />
                  </>
                ) : (
                  <WoolRope a={ropePoints.a} b={ropePoints.b} className={`rope-tinted-${cordColorId}`} />
                )}
              </svg>

              <div className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                <Pin className="size-3" /> Prop continuity thread · ResizeObserver live
              </div>
            </div>
          </div>

          {/* 3. Standalone LetterPaper */}
          <LetterPaper
            title="Director’s Memo — Harbor Sequence"
            subtitle="Shooting Day 04 · Nov 27, 2026 · Unit A"
            className="min-h-[250px]"
          >
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p className="m-0">
                Hold camera height at eye level throughout the pier exchange so the rotating lighthouse beam sweeps cleanly behind Elena&apos;s silhouette on the turn of dialogue.
              </p>
              <p className="m-0">
                Lens package: <strong className="text-foreground">35mm Cooke Panchro, T2.2</strong>. Sound roll begins four seconds before the foghorn cue to capture room-tone wash.
              </p>
              <div className="flex items-center justify-between pt-2 font-mono text-xs text-muted-foreground/80">
                <span>CC: Cinematography · Script Supervisor</span>
                <span>REV. BLUE</span>
              </div>
            </div>
          </LetterPaper>

          {/* 4. A4PaperStack & ElectricBorder */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-foreground">A4PaperStack (Hover to Fan)</span>
              <div className="h-[228px] p-2">
                <A4PaperStack interactive frontClassName="bg-background p-5 pl-9 flex flex-col justify-between">
                  <A4BindingRail />
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      SHOOTING DRAFT · 112 PP
                    </div>
                    <div className="mt-2 font-serif text-lg font-semibold text-foreground">
                      MIDNIGHT HARBOR
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">Written by Elena Vance</div>
                  </div>
                  <div className="flex items-center justify-between border-t border-hairline pt-2 font-mono text-[10px] text-muted-foreground">
                    <span>REEL 01–06</span>
                    <span>REV. 04</span>
                  </div>
                </A4PaperStack>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">ElectricBorder</span>
                <div className="flex items-center gap-1.5">
                  {[
                    { label: 'Theme Primary', value: 'var(--primary)' },
                    { label: 'Cobalt', value: '#1565C0' },
                    { label: 'Burnt Orange', value: '#E65100' },
                  ].map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setElectricColor(item.value)}
                      title={item.label}
                      aria-label={`Set ElectricBorder color ${item.label}`}
                      className="size-3.5 rounded-full ring-1 ring-black/20"
                      style={{ backgroundColor: item.value }}
                    />
                  ))}
                  <Toggle
                    size="sm"
                    checked={electricActive}
                    onChange={setElectricActive}
                    aria-label="Toggle ElectricBorder"
                  />
                </div>
              </div>
              <div className="flex-1 p-1.5">
                <ElectricBorder
                  color={electricColor}
                  isActive={electricActive}
                  thickness={2.5}
                  chaos={0.45}
                  className="h-full rounded-xl"
                >
                  <div className="flex h-full min-h-[208px] flex-col justify-between rounded-xl border border-hairline bg-background p-4">
                    <div className="inline-flex w-fit items-center gap-1.5 rounded-md bg-muted px-2 py-1 font-mono text-[10px] font-semibold text-foreground">
                      <Zap className="size-3 text-primary" /> ACTIVE HERO FRAME
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground">Keyframe Locked</div>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        SVG turbulence displacement rim with automatic WebKit CSS glow fallback.
                      </p>
                    </div>
                  </div>
                </ElectricBorder>
              </div>
            </div>
          </div>
        </div>
      </Specimen>

      {/* ━━━ 05 · Color, Entities, Porthole Avatars & SelectionCapsule ━━━ */}
      <Specimen
        id="signature-entities"
        index="05"
        title="Color, Entities, Porthole Avatars & SelectionCapsule"
        subtitle="37-color HoneycombColorPicker, deterministic EntityChip & Monogram, superellipse AvatarGenerator studio, 5-tone ValuePill, and Houdini SelectionCapsule."
        importPath="laper-design/signature"
        surface="panel"
        code={ENTITIES_CODE}
      >
        <div className="grid gap-6 lg:grid-cols-3">
          {/* HoneycombColorPicker */}
          <div className="space-y-3 rounded-xl border border-hairline bg-background p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">HoneycombColorPicker</span>
              <span className="font-mono text-xs text-muted-foreground">{pickedColor.toUpperCase()}</span>
            </div>
            <div className="flex justify-center py-1">
              <HoneycombColorPicker selectedColor={pickedColor} onChange={setPickedColor} />
            </div>
          </div>

          {/* EntityChip, Monogram & ValuePill */}
          <div className="space-y-5 rounded-xl border border-hairline bg-background p-4">
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-foreground">EntityChip &amp; Monogram Cast</div>
              <div className="flex flex-wrap items-center gap-2">
                <EntityChip name="Elena Vance" color={pickedColor} />
                <EntityChip name="Marcus Chen" color="#1565C0" />
                <EntityChip name="Sora Sato" color="#E65100" />
                <EntityChip name="Harbor Pier" />
                <EntityChip name="Brass Chronometer" />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Monogram color={pickedColor}>E</Monogram>
                <Monogram color="#1565C0">M</Monogram>
                <Monogram color="#E65100">S</Monogram>
                <span className="text-xs text-muted-foreground">Synced to picked hue</span>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-hairline pt-4">
              <div className="text-xs font-semibold text-foreground">ValuePill (5 Semantic Tones)</div>
              <div className="flex flex-wrap items-center gap-1.5">
                <ValuePill tone="neutral">Neutral</ValuePill>
                <ValuePill tone="primary">Primary</ValuePill>
                <ValuePill tone="success">Picture Lock</ValuePill>
                <ValuePill tone="warning">In Review</ValuePill>
                <ValuePill tone="danger">Continuity Gap</ValuePill>
              </div>
            </div>
          </div>

          {/* AvatarGenerator Porthole Studio */}
          <div className="space-y-4 rounded-xl border border-hairline bg-background p-4">
            <div className="text-xs font-semibold text-foreground">
              AvatarGenerator · Porthole Studio
            </div>
            <Input
              value={avatarSeedName}
              onChange={(e) => setAvatarSeedName(e.target.value)}
              placeholder="Type any cast name or seed…"
              aria-label="Avatar seed name"
            />
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <AvatarGenerator
                userProfile={{ id: avatarSeedName || 'live', nickname: avatarSeedName || 'Elena' }}
                size={48}
              />
              <AvatarGenerator userProfile={{ id: 'u-marcus', nickname: 'Marcus Chen' }} size={40} />
              <AvatarGenerator userProfile={{ id: 'u-sora', nickname: 'Sora Sato' }} size={40} />
              <AvatarGenerator vacant size={40} />
            </div>
            <p className="text-xs text-muted-foreground">
              Deterministic superellipse porthole mask + live seed monogram.
            </p>
          </div>
        </div>

        {/* Floating SelectionCapsule Bar */}
        <div className="mt-6 flex flex-col items-center justify-center gap-3 rounded-xl border border-hairline bg-window px-4 py-7">
          <SelectionCapsule>
            <SelectionCapsuleButton
              icon={Wand2}
              onClick={() => setCapsuleAction('SelectionCapsule → Rewrite Subtext')}
            >
              Rewrite
            </SelectionCapsuleButton>
            <SelectionCapsuleDivider />
            <SelectionCapsuleButton
              icon={Camera}
              onClick={() => setCapsuleAction('SelectionCapsule → Generate Shot Breakdown')}
            >
              Shot Breakdown
            </SelectionCapsuleButton>
            <SelectionCapsuleDivider />
            <SelectionCapsuleButton
              icon={Palette}
              onClick={() => setCapsuleAction('SelectionCapsule → Adjust Noir Tone')}
            >
              Tone
            </SelectionCapsuleButton>
          </SelectionCapsule>
          <span className="font-mono text-xs text-muted-foreground">{capsuleAction}</span>
        </div>
      </Specimen>

      {/* ━━━ 06 · RecordsTable, CommandPalette & TableOfContents ━━━ */}
      <Specimen
        id="signature-records"
        index="06"
        title="RecordsTable, CommandPalette & TableOfContents"
        subtitle="Full-featured TanStack v8 RecordsTable with built-in toolbar, filter bar, status grouping, search highlight, and inline double-click editing."
        importPath="laper-design/signature"
        surface="panel"
        code={RECORDS_CODE}
      >
        <div className="space-y-6">
          {/* Fixed h-96 RecordsTable frame with native toolbar + filterBar + inline edit */}
          <div className="h-96 overflow-hidden rounded-xl ring-1 ring-hairline">
            <RecordsTable<SceneRecord>
              data={filteredRows}
              columns={columns}
              getRowId={(r) => r.id}
              defaultSortKey="code"
              searchValue={search}
              selectedIds={selectedIds}
              onSelectedIdsChange={setSelectedIds}
              onCellEdit={handleCellEdit}
              labels={{
                hint: 'Click header to sort · Double-click Heading or Duration to edit · Shift-click range',
                rowCount: (n) => `${n} scenes`,
                selectedCount: (n) => `${n} selected`,
              }}
              groupBy={
                groupByStatus
                  ? {
                      key: 'status',
                      groups: [
                        { id: 'locked', name: 'Locked Cut', color: 'var(--primary)' },
                        { id: 'review', name: 'In Director Review', color: '#E65100' },
                        { id: 'draft', name: 'Working Draft', color: '#1565C0' },
                      ],
                    }
                  : undefined
              }
              toolbar={
                <div className="flex flex-wrap items-center gap-2.5">
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter scenes or cast…"
                    className="h-8 w-52 text-xs"
                  />
                  <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
                    <Toggle
                      size="sm"
                      checked={groupByStatus}
                      onChange={setGroupByStatus}
                      aria-label="Group by status"
                    />
                    <span>Group by status</span>
                  </label>
                  <Button
                    variant="ghost"
                    size="small"
                    leftIcon={<RotateCcw className="size-3" />}
                    onClick={() => {
                      setRows(INITIAL_SCENES);
                      setSearch('');
                      setStatusFilter('all');
                      setSelectedIds(new Set(['1']));
                    }}
                  >
                    Reset
                  </Button>
                </div>
              }
              filterBar={
                <RecordsFilterBar
                  filters={filters}
                  value={statusFilter}
                  onChange={setStatusFilter}
                  ariaLabel="Filter scenes by status"
                />
              }
              renderSelectionBar={({ selectedIds: sel, clear }) => (
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-foreground">{sel.size} scenes selected</span>
                  <Button variant="ghost" size="small" onClick={clear}>
                    Clear
                  </Button>
                  <Button
                    variant="danger"
                    size="small"
                    onClick={() => {
                      setRows((prev) => prev.filter((r) => !sel.has(r.id)));
                      clear();
                    }}
                  >
                    Omit Selected
                  </Button>
                </div>
              )}
            />
          </div>

          {/* CommandPalette + TableOfContents */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-background p-5">
              <div className="space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  CommandPalette Specimen
                </div>
                <CommandPaletteTrigger
                  placeholder="Jump to scene or studio action…"
                  onClick={() => setPaletteOpen(true)}
                />
                <p className="text-xs text-muted-foreground">
                  Keyboard-navigable modal search with match highlighting and breadcrumb trails.
                </p>
              </div>
              <div className="rounded-lg border border-hairline bg-panel px-3 py-2 font-mono text-xs text-muted-foreground">
                {lastPaletteAction}
              </div>
              <CommandPalette
                open={paletteOpen}
                onOpenChange={setPaletteOpen}
                query={paletteQuery}
                onQueryChange={setPaletteQuery}
                groups={paletteGroups}
              />
            </div>

            <div className="rounded-xl border border-hairline bg-background p-5">
              <TableOfContents>
                <TableOfContents.Title>Midnight Harbor · Structure</TableOfContents.Title>
                <TableOfContents.List>
                  <TableOfContents.Group label="Act I — Setup">
                    <TableOfContents.Item
                      href="#act-1-opening"
                      active={activeToc === 'act-1-opening'}
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveToc('act-1-opening');
                      }}
                    >
                      SC-01 · Harbor Pier Dawn
                    </TableOfContents.Item>
                    <TableOfContents.Item
                      href="#act-1-clockmaker"
                      active={activeToc === 'act-1-clockmaker'}
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveToc('act-1-clockmaker');
                      }}
                    >
                      SC-02 · Clockmaker Shop
                    </TableOfContents.Item>
                  </TableOfContents.Group>
                  <TableOfContents.Group label="Act II — Confrontation">
                    <TableOfContents.Item
                      href="#act-2-diner"
                      active={activeToc === 'act-2-diner'}
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveToc('act-2-diner');
                      }}
                    >
                      SC-03 · Rainy Diner Subtext
                    </TableOfContents.Item>
                    <TableOfContents.Item
                      href="#act-2-roof"
                      active={activeToc === 'act-2-roof'}
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveToc('act-2-roof');
                      }}
                    >
                      SC-04 · Observatory Roof
                    </TableOfContents.Item>
                  </TableOfContents.Group>
                </TableOfContents.List>
              </TableOfContents>
            </div>
          </div>
        </div>
      </Specimen>
    </div>
  );
}
