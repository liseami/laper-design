/**
 * [INPUT]: All foundational primitive components and types in src/primitives/
 * [OUTPUT]: Subpath barrel for `laper-design/primitives`
 * [POS]: packages/laper-design/src/primitives/index.ts
 * [PROTOCOL]: Update this header on change.
 */

// Menu styling & selector helpers
export {
  MENU_SURFACE_CLASS,
  MENU_CONTENT_MOTION_CLASS,
  SUBMENU_CONTENT_MOTION_CLASS,
  MENU_ITEM_CLASS,
  MENU_SEPARATOR_CLASS,
} from './menu-style';
export {
  SELECTOR_MENU_CLASS,
  SELECTOR_ITEM_CLASS,
  selectorItemHighlight,
} from './selector-menu-styles';
export {
  SelectorMenuItem,
  type SelectorMenuItemProps,
} from './selector-menu';

// Core Radix-backed & form primitives
export { Avatar, AvatarImage, AvatarFallback } from './avatar';
export { Badge, badgeVariants, type BadgeProps } from './badge';
export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
  type CardProps,
} from './card';
export { Separator } from './separator';
export {
  Divider,
  type DividerProps,
  type DividerOrientation,
  type DividerVariant,
  type DividerSpacing,
  type DividerLabelPosition,
} from './divider';
export { Label, type LabelProps } from './label';
export { Input, type InputProps } from './input';
export { Textarea, TextArea, type TextareaProps } from './textarea';
export {
  Progress,
  CircularProgress,
  type ProgressProps,
  type CircularProgressProps,
} from './progress';
export { RadioGroup, RadioGroupItem } from './radio-group';
export { RadixScrollArea, ScrollBar } from './radix-scroll-area';
export { Tabs, TabsList, TabsTrigger, TabsContent } from './tabs';
export {
  Tip,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
  TOOLTIP_POPUP_CLASS,
  TOOLTIP_SIDE_OFFSET,
  TooltipArrowSvg,
  type TooltipTone,
  type TipProps,
} from './tooltip';
export {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverAnchor,
} from './popover';
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
} from './dropdown-menu';
export {
  DropdownSelect,
  type DropdownSelectProps,
  type DropdownSelectLabels,
} from './dropdown-select';
export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
} from './context-menu';
export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
} from './select';

// Buttons & actions
export {
  Button,
  ShinyLoadingEffect,
  EmphasisEffect,
  PrismaticEffect,
  ButtonContent,
  DESIGN_CONSTANTS as BUTTON_DESIGN_CONSTANTS,
  SIZE_CONFIG as BUTTON_SIZE_CONFIG,
  PADDING_CONFIG as BUTTON_PADDING_CONFIG,
  ICON_SIZE_MAP as BUTTON_ICON_SIZE_MAP,
  VARIANT_STYLES as BUTTON_VARIANT_STYLES,
  EMPHASIS_TOKENS,
  emphasisStyle,
  PRISMATIC_EMPHASIS_VARS,
  GLOW_COLORS,
  PRISMATIC_CONFIG,
  PRISMATIC_THEMES,
  type ButtonProps,
  type ButtonVariant,
  type ButtonSize,
  type PrismaticPalette,
  type PrismaticEffectProps,
  type ButtonContentProps,
} from './Button';
export { CircleButton, type CircleButtonProps } from './CircleButton';
export {
  IconButton,
  type IconButtonProps,
  type IconButtonSize,
} from './IconButton';
export {
  MediaActionButton,
  MediaActionBar,
  type MediaActionButtonProps,
  type MediaActionBarProps,
  type MediaActionButtonSize,
} from './MediaActionButton';
export {
  MenuRowButton,
  type MenuRowButtonProps,
  type MenuRowJustify,
  type MenuRowAlign,
  type MenuRowTone,
} from './MenuRowButton';

// Controls, inputs & badges
export {
  Toggle,
  LaperToggle,
  type ToggleProps,
  type LaperToggleProps,
  type ToggleSize,
} from './Toggle';
export {
  OptionRow,
  type OptionRowProps,
  type OptionRowIcon,
} from './OptionRow';
export { SectionTitle, type SectionTitleProps } from './SectionTitle';
export {
  StatusDot,
  type StatusDotProps,
  type StatusDotState,
} from './StatusDot';
export {
  StatusIndicator,
  StatusGroup,
  type StatusIndicatorProps,
  type StatusGroupProps,
  type StatusItem,
  type StatusType,
  type StatusSize,
} from './StatusIndicator';
export {
  Tag,
  TagGroup,
  type TagProps,
  type TagGroupProps,
  type TagItem,
  type TagVariant,
  type TagSize,
  type TagColor,
} from './Tag';
export { CountBadge, type CountBadgeProps } from './CountBadge';
export { Container, type ContainerProps } from './Container';
export { Text, type TextProps } from './Text';
export {
  BaseRowLayout,
  RowHeader,
  RowTitle,
  RowMeta,
  RowContent,
  RowFooter,
  type BaseRowLayoutProps,
  type RowTitleProps,
  type RowSubProps,
} from './BaseRowLayout';
export {
  FormSection,
  FormField,
  type FormSectionProps,
  type FormFieldProps,
} from './FormSection';
export { TextAreaSection, type TextAreaSectionProps } from './TextAreaSection';
export {
  NumberStepper,
  type NumberStepperProps,
  type NumberStepperLabels,
} from './NumberStepper';
export {
  ChipsInput,
  type ChipsInputProps,
  type ChipsInputLabels,
} from './ChipsInput';
export {
  Calendar,
  CalendarDayButton,
  type CalendarProps,
} from './Calendar';
export {
  DatePicker,
  type DatePickerProps,
  type DatePickerLabels,
} from './DatePicker';
export { RenameInput, type RenameInputProps } from './RenameInput';

// Feedback, loading & navigation
export {
  Loading,
  LoadingBlock,
  InlineLoading,
  BeatLoading,
  type LoadingProps,
  type LoadingBlockProps,
  type InlineLoadingProps,
  type BeatLoadingProps,
  type LoadingSize,
} from './Loading';
export {
  AnimatedSpinner,
  type AnimatedSpinnerProps,
  type AnimatedSpinnerType,
} from './AnimatedSpinner';
export {
  Skeleton,
  SkeletonLine,
  SkeletonText,
  type SkeletonProps,
  type SkeletonLineProps,
  type SkeletonTextProps,
} from './Skeleton';
export {
  Pagination,
  type PaginationProps,
  type PaginationLabels,
  type PaginationInfoProps,
  type PaginationPageSizeProps,
  type PaginationControlsProps,
} from './Pagination';
export {
  SegmentedControl,
  type SegmentedControlProps,
  type SegmentItem,
  type SegmentIcon,
} from './SegmentedControl';
export {
  SegmentedPager,
  type SegmentedPagerProps,
  type SegmentedPagerLabels,
} from './SegmentedPager';
export {
  PanelHeader,
  HeaderTitleWithCount,
  type PanelHeaderProps,
  type HeaderTitleWithCountProps,
} from './PanelHeader';
export {
  AlertModal,
  StandaloneAlertModal,
  type AlertOptions,
  type AlertModalProps,
  type AlertLabels,
} from './Alert';
export { Alert } from './Alert/alertApi';
export {
  Toast,
  ToastContainer,
  type ToastProps,
  type ToastContainerProps,
  type ToastType,
  type ToastId,
  type ToastLabels,
} from './Toast';

// Scroll, shell, surfaces & hints
export {
  ScrollArea,
  LaperScrollArea,
  type ScrollAreaProps,
  type LaperScrollAreaProps,
} from './ScrollArea';
export {
  ScrollEdgeFade,
  type ScrollEdgeFadeProps,
} from './ScrollEdgeFade';
export {
  AutoScrollEdgeFades,
  type AutoScrollEdgeFadesProps,
} from './ScrollEdgeFade/AutoScrollEdgeFades';
export { GlobalTooltipLayer } from './GlobalTooltipLayer';
export { SoftPanel, type SoftPanelProps } from './SoftPanel';
export {
  ResizeHandle,
  useResizableWidth,
  type ResizeHandleElementProps,
} from './ResizeHandle';
export {
  NavRail,
  NavRailGroup,
  NavRailButton,
  NavRailSlot,
  NAV_RAIL_TIP_OFFSET,
  type NavRailProps,
  type NavRailButtonProps,
  type NavRailIcon,
} from './NavRail';
export {
  AppleCard,
  type AppleCardProps,
  type AppleCardRadius,
} from './AppleCard';
export {
  AnchoredBubble,
  type AnchoredBubbleProps,
  type AnchoredBubblePlacement,
  type AnchoredBubbleSurface,
} from './AnchoredBubble';
export { KeyboardHint, type KeyboardHintProps } from './KeyboardHint';
export {
  KeyboardKey,
  type KeyboardKeyProps,
  type KeyboardKeySize,
} from './KeyboardKey';
export {
  EmptyState,
  type EmptyStateProps,
  type EmptyStateSize,
} from './EmptyState';
