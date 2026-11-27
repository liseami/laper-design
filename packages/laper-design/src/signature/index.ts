/**
 * [INPUT]: Receipt · Ticket · Keycap · CuteTag · CardEars · WoolRope · ElectricBorder · LetterPaper · A4PaperContainer · A4PaperStack · a4CardGeometry · HoneycombColorPicker · EntityChip · AvatarGenerator · ValuePill · CommandPalette · TableOfContents · AnimatedList · RecordsTable · SelectionCapsule · TextMorph · OrbitImages
 * [OUTPUT]: Subpath barrel for `laper-design/signature`
 * [POS]: packages/laper-design/src/signature/index.ts
 * [PROTOCOL]: Update this header on change.
 */

export {
  ReceiptPlate,
  ReceiptPaper,
  ReceiptTear,
  ReceiptHeader,
  ReceiptSpaced,
  ReceiptSection,
  ReceiptCaption,
  ReceiptFaint,
  ReceiptDashes,
  ReceiptDoubleRule,
  ReceiptLine,
  ReceiptTag,
  ReceiptSignature,
  ReceiptSignedStub,
  ReceiptChangelogCard,
  ReceiptBarcode,
  ReceiptFlourish,
  type ReceiptPlateProps,
  type ReceiptSurface,
  type ReceiptHost,
  type ReceiptPaperProps,
  type ReceiptSpacedProps,
  type ReceiptHeaderProps,
  type ReceiptSectionProps,
  type ReceiptLineProps,
  type ReceiptTagProps,
  type ReceiptSignatureProps,
  type ReceiptSignedStubProps,
  type ReceiptChangelogGroupData,
  type ReceiptChangelogCardProps,
  type ReceiptBarcodeProps,
  type ReceiptBarcodeVariant,
  type ReceiptFlourishProps,
} from './Receipt';
export {
  BARCODE_BARS,
  INK_JITTER,
  INK_BLEED,
  INK_BLEED_ALPHA,
  INK_RAG,
  receiptHash,
  receiptSerial,
  normalizeReceiptSeed,
  generateBarcodeBars,
  generateFlourishPath,
  type BarcodeBarSpec,
  type BarcodeLayout,
} from './Receipt/receiptCore';

export {
  Ticket,
  TicketTool,
  type TicketProps,
  type TicketToolProps,
  type TicketTone,
  type TicketStamp,
  type TicketAction,
} from './Ticket';

export { Keycap, type KeycapProps } from './Keycap';

export { CuteTag, type CuteTagProps } from './CuteTag';

export { CardEars, type CardEarsFace, type CardEarsProps } from './CardEars';

export {
  WoolRope,
  WoolEyelet,
  SHADOW_OFFSET,
  HI_OFFSET,
  type WoolPoint,
  type WoolRopeProps,
  type WoolEyeletProps,
} from './WoolRope';

export { ElectricBorder, type ElectricBorderProps } from './ElectricBorder';

export { LetterPaper, type LetterPaperProps } from './LetterPaper';

export {
  A4PaperContainer,
  type A4PaperVariant,
  type A4PaperContainerLabels,
  type A4PaperContainerProps,
} from './A4PaperContainer';
export {
  A4PaperStack,
  A4BindingRail,
  type A4PaperStackProps,
  type A4BindingRailProps,
} from './A4PaperStack';
export { A4_CARD_STYLE, A4_BINDING_HOLES_STYLE } from './a4CardGeometry';

export {
  HoneycombColorPicker,
  type HoneycombColorPickerLabels,
  type HoneycombColorPickerProps,
} from './HoneycombColorPicker';

export {
  EntityChip,
  Monogram,
  type EntityChipProps,
  type MonogramProps,
} from './EntityChip';

export {
  AvatarGenerator,
  PortholeSlot,
  type AvatarGeneratorProps,
  type AvatarGeneratorUserProfile,
  type PortholeSlotProps,
} from './AvatarGenerator';
export {
  extractDisplayText,
  generateAvatarData,
  generateBatchAvatarData,
  clearAvatarCache,
  clearAllAvatarCache,
  type AvatarData,
  type AvatarBatchUserInput,
} from './AvatarGenerator/avatarUtils';
export {
  PORTHOLE,
  portholeBox,
  portholePath,
  insetRect,
  gradientLine,
  type Box,
  type Rect,
} from './AvatarGenerator/portholeGeometry';

export {
  ValuePill,
  type ValuePillTone,
  type ValuePillProps,
} from './ValuePill';

export {
  CommandPalette,
  CommandPaletteTrigger,
  HighlightedText,
  type CommandPaletteItem,
  type CommandPaletteGroup,
  type CommandPaletteLabels,
  type CommandPaletteProps,
  type CommandPaletteTriggerProps,
  type HighlightedTextProps,
} from './CommandPalette';
export {
  matchRanges,
  useCommandPaletteShortcut,
  type HighlightRange,
} from './CommandPalette/lib';

export {
  TableOfContents,
  type TocItemProps,
  type TocGroupProps,
} from './TableOfContents';
export {
  useTableOfContentsActiveId,
  type UseTableOfContentsActiveIdOptions,
  type UseTableOfContentsActiveIdResult,
} from './TableOfContents/useTableOfContentsActiveId';

export {
  AnimatedList,
  AnimatedListItem,
  type AnimatedListVariant,
  type AnimatedListProps,
  type AnimatedListItemProps,
} from './AnimatedList';

export {
  RecordsTable,
  RecordsFilterBar,
  RecordsHighlight,
  RecordsTag,
  RecordsDot,
  GridTable,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  useRecordsSearch,
  type RecordsTagProps,
  type TableHeadProps,
  type TableCellProps,
  type RecordsAlign,
  type RecordsColumn,
  type RecordsColumnMeta,
  type RecordsFilter,
  type RecordsFilterBarProps,
  type RecordsGroup,
  type RecordsGroupBy,
  type RecordsSelectionBarApi,
  type RecordsSorting,
  type RecordsSortDirection,
  type RecordsTableLabels,
  type RecordsTableProps,
  type RecordsTone,
} from './RecordsTable';

export {
  SelectionCapsule,
  SelectionCapsuleButton,
  SelectionCapsuleDivider,
  useDomSelectionRect,
  type SelectionCapsuleVariant,
  type SelectionCapsuleIcon,
  type SelectionCapsuleProps,
  type SelectionCapsuleButtonProps,
  type DomSelectionSnapshot,
  type UseDomSelectionRectOptions,
} from './SelectionCapsule';

export { TextMorph, type TextMorphProps } from './TextMorph';

export {
  OrbitImages,
  type OrbitShape,
  type OrbitImagesProps,
} from './OrbitImages';
