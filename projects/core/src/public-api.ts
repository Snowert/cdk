/*
 * Surface d'API publique de @cdk/core
 */

// Composants
export { AutocompleteComponent } from './lib/components/autocomplete';

export { BadgeComponent } from './lib/components/badge';
export type { BadgeVariant } from './lib/components/badge';

export { BottomSheetComponent } from './lib/components/bottom-sheet';

export { ButtonComponent } from './lib/components/button';
export type { ButtonType, ButtonVariant } from './lib/components/button';

export { ButtonToggleComponent } from './lib/components/button-toggle';

export { CardComponent } from './lib/components/card';

export { CheckboxComponent } from './lib/components/checkbox';

export { ChipComponent, ChipsComponent } from './lib/components/chips';
export type { ChipVariant } from './lib/components/chips';

export { DatepickerComponent } from './lib/components/datepicker';
export type { CalendarDayCell } from './lib/components/datepicker';

export { DividerComponent } from './lib/components/divider';
export type { DividerOrientation } from './lib/components/divider';

export { AccordionComponent, ExpansionPanelComponent, ExpansionPanelContentDirective } from './lib/components/expansion-panel';

export { FigureCaptionComponent, FigureComponent } from './lib/components/figure';
export type {
  FigureCaptionAlign,
  FigureCaptionPosition,
  FigureImageLoading,
} from './lib/components/figure';

export { FormFieldComponent } from './lib/components/form-field';

export { GridListComponent, GridTileComponent } from './lib/components/grid-list';
export type { GridGap } from './lib/components/grid-list';

export { IconComponent } from './lib/components/icon';
export type { IconSize } from './lib/components/icon';

export { InputComponent } from './lib/components/input';
export type { InputType } from './lib/components/input';

export { ListComponent, ListItemComponent } from './lib/components/list';

export { MenuComponent, MenuTriggerDirective } from './lib/components/menu';
export type { MenuItem } from './lib/components/menu';

export { ModalComponent } from './lib/components/modal';

export { PaginatorComponent } from './lib/components/paginator';
export type { PageEvent } from './lib/components/paginator';

export { ProgressBarComponent } from './lib/components/progress-bar';
export type { ProgressMode, ProgressVariant } from './lib/components/progress-bar';

export { ProgressSpinnerComponent } from './lib/components/progress-spinner';
export type { SpinnerMode, SpinnerSize } from './lib/components/progress-spinner';

export { RadioComponent } from './lib/components/radio';
export type { RadioOrientation } from './lib/components/radio';

export { SelectComponent } from './lib/components/select';

export { SidenavComponent, SidenavContentDirective } from './lib/components/sidenav';
export type { SidenavMode, SidenavPosition } from './lib/components/sidenav';

export { SlideToggleComponent } from './lib/components/slide-toggle';

export { SliderComponent } from './lib/components/slider';

export { SnackbarComponent } from './lib/components/snackbar';
export type { SnackbarVariant } from './lib/components/snackbar';

export { SortHeaderComponent } from './lib/components/sort-header';
export type { SortDirection, SortState } from './lib/components/sort-header';

export { StepComponent, StepContentDirective, StepperComponent } from './lib/components/stepper';
export type { StepperOrientation } from './lib/components/stepper';

export { TableComponent } from './lib/components/table';
export type { TableColumn, TableColumnAlign, TableRow } from './lib/components/table';

export { TabComponent, TabContentDirective, TabsComponent } from './lib/components/tabs';

export { TimepickerComponent } from './lib/components/timepicker';

export { ToolbarComponent } from './lib/components/toolbar';
export type { ToolbarVariant } from './lib/components/toolbar';

export { TooltipComponent, TooltipDirective } from './lib/components/tooltip';
export type { TooltipPosition } from './lib/components/tooltip';

export { TreeComponent } from './lib/components/tree';
export type { FlatTreeItem, TreeNode } from './lib/components/tree';

// Directives
export { RippleDirective } from './lib/directives/ripple';

// Formulaires
export {
  AbstractBooleanControl,
  AbstractControl,
  AbstractNumericControl,
  AbstractSelectionControl,
  AbstractTextControl,
  Validators,
} from './lib/forms';
export type { BooleanLabelPosition, SelectOption } from './lib/forms';

// Services
export {
  BOTTOM_SHEET_DATA,
  BOTTOM_SHEET_REF,
  BottomSheetService,
  MODAL_DATA,
  OVERLAY_DIALOG_REF,
  OverlayService,
  SnackbarService,
} from './lib/services';
export type {
  BottomSheetConfig,
  BottomSheetRef,
  ModalSize,
  OverlayConfig,
  OverlayDialogRef,
  SnackbarConfig,
  SnackbarRef,
} from './lib/services';

// Pipes
export {
  AsyncPipe,
  CurrencyPipe,
  DATE_PIPE_DEFAULT_OPTIONS,
  DATE_PIPE_DEFAULT_TIMEZONE,
  DatePipe,
  DecimalPipe,
  I18nPluralPipe,
  I18nSelectPipe,
  JsonPipe,
  KeyValuePipe,
  LowerCasePipe,
  PercentPipe,
  SafeHtmlPipe,
  SlicePipe,
  TitleCasePipe,
  UpperCasePipe,
} from './lib/pipes';
export type { DatePipeConfig, KeyValue } from './lib/pipes';

// Utilitaires
export { generateUuidV4 } from './lib/utils';
export type { Uuid } from './lib/utils';
