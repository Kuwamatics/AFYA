/**
 * Extended chat message types supporting appointment scheduling
 * Extends the basic LLM message interface with rich interactive components
 */

/**
 * Base message type for LLM interactions
 */
export type BaseChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

/**
 * Appointment slot information
 */
export interface AppointmentSlot {
  date: string; // ISO date string (YYYY-MM-DD)
  time: string; // HH:MM format
  providerId: number;
  isAvailable: boolean;
}

/**
 * Provider information for appointment scheduling
 */
export interface ProviderInfo {
  id: number;
  name?: string;
  specialization: string;
  visitMode: "telehealth_only" | "in_person_only" | "both";
  location?: string;
  bio?: string;
  rating?: number;
}

/**
 * Appointment scheduling request message
 * Sent by assistant to initiate appointment booking
 */
export interface AppointmentSchedulingMessage {
  type: "appointment_scheduling";
  providerId: number;
  provider: ProviderInfo;
  slots: AppointmentSlot[];
  message: string; // Accompanying text message
}

/**
 * Appointment confirmation message
 * Sent by assistant after successful booking
 */
export interface AppointmentConfirmationMessage {
  type: "appointment_confirmation";
  appointmentId?: number;
  date: string;
  time: string;
  provider: ProviderInfo;
  visitMode: "video" | "in_person";
  message: string;
  nextSteps?: string[];
}

/**
 * Provider selection message
 * Sent by assistant to show provider options
 */
export interface ProviderSelectionMessage {
  type: "provider_selection";
  providers: Array<ProviderInfo & { appointmentCount?: number }>;
  message: string;
  allowMultiSelect?: boolean;
}

/**
 * Visit mode selection message
 * Sent by assistant to let user choose telehealth or in-person
 */
export interface VisitModeSelectionMessage {
  type: "visit_mode_selection";
  providerId: number;
  provider: ProviderInfo;
  message: string;
  availableModes: ("video" | "in_person")[];
}

/**
 * Action button message
 * Generic message with action buttons
 */
export interface ActionButtonMessage {
  type: "action_buttons";
  message: string;
  actions: Array<{
    id: string;
    label: string;
    action: "book_appointment" | "view_providers" | "cancel" | "confirm";
  }>;
}

/**
 * Error message with recovery options
 */
export interface ErrorMessage {
  type: "error";
  message: string;
  errorCode?: string;
  recoveryActions?: Array<{
    id: string;
    label: string;
  }>;
}

/**
 * Info/success message
 */
export interface InfoMessage {
  type: "info" | "success";
  message: string;
  icon?: "check" | "info" | "warning";
}

/**
 * Union type of all extended message types
 */
export type ExtendedChatMessage =
  | BaseChatMessage
  | AppointmentSchedulingMessage
  | AppointmentConfirmationMessage
  | ProviderSelectionMessage
  | VisitModeSelectionMessage
  | ActionButtonMessage
  | ErrorMessage
  | InfoMessage;

/**
 * Chat message with metadata
 */
export interface ChatMessageWithMetadata extends BaseChatMessage {
  id?: string;
  timestamp?: Date;
  metadata?: {
    type?: string;
    appointmentId?: number;
    providerId?: number;
    [key: string]: any;
  };
}

/**
 * Appointment scheduling context for chat
 */
export interface AppointmentSchedulingContext {
  step: "provider_selection" | "date_selection" | "time_selection" | "confirmation" | "complete";
  selectedProviderId?: number;
  selectedDate?: string;
  selectedTime?: string;
  visitMode?: "video" | "in_person";
  notes?: string;
}

/**
 * Type guard functions
 */
export const isAppointmentSchedulingMessage = (
  msg: any
): msg is AppointmentSchedulingMessage => msg.type === "appointment_scheduling";

export const isAppointmentConfirmationMessage = (
  msg: any
): msg is AppointmentConfirmationMessage => msg.type === "appointment_confirmation";

export const isProviderSelectionMessage = (
  msg: any
): msg is ProviderSelectionMessage => msg.type === "provider_selection";

export const isVisitModeSelectionMessage = (
  msg: any
): msg is VisitModeSelectionMessage => msg.type === "visit_mode_selection";

export const isActionButtonMessage = (msg: any): msg is ActionButtonMessage =>
  msg.type === "action_buttons";

export const isErrorMessage = (msg: any): msg is ErrorMessage =>
  msg.type === "error";

export const isInfoMessage = (msg: any): msg is InfoMessage =>
  msg.type === "info" || msg.type === "success";

export const isExtendedMessage = (msg: any): msg is ExtendedChatMessage =>
  isAppointmentSchedulingMessage(msg) ||
  isAppointmentConfirmationMessage(msg) ||
  isProviderSelectionMessage(msg) ||
  isVisitModeSelectionMessage(msg) ||
  isActionButtonMessage(msg) ||
  isErrorMessage(msg) ||
  isInfoMessage(msg);

/**
 * Helper to create appointment scheduling message
 */
export function createAppointmentSchedulingMessage(
  providerId: number,
  provider: ProviderInfo,
  slots: AppointmentSlot[],
  message: string
): AppointmentSchedulingMessage {
  return {
    type: "appointment_scheduling",
    providerId,
    provider,
    slots,
    message,
  };
}

/**
 * Helper to create appointment confirmation message
 */
export function createAppointmentConfirmationMessage(
  date: string,
  time: string,
  provider: ProviderInfo,
  visitMode: "video" | "in_person",
  message: string,
  appointmentId?: number,
  nextSteps?: string[]
): AppointmentConfirmationMessage {
  return {
    type: "appointment_confirmation",
    appointmentId,
    date,
    time,
    provider,
    visitMode,
    message,
    nextSteps,
  };
}

/**
 * Helper to create provider selection message
 */
export function createProviderSelectionMessage(
  providers: Array<ProviderInfo & { appointmentCount?: number }>,
  message: string,
  allowMultiSelect = false
): ProviderSelectionMessage {
  return {
    type: "provider_selection",
    providers,
    message,
    allowMultiSelect,
  };
}

/**
 * Helper to create visit mode selection message
 */
export function createVisitModeSelectionMessage(
  providerId: number,
  provider: ProviderInfo,
  message: string,
  availableModes: ("video" | "in_person")[]
): VisitModeSelectionMessage {
  return {
    type: "visit_mode_selection",
    providerId,
    provider,
    message,
    availableModes,
  };
}

/**
 * Helper to create action button message
 */
export function createActionButtonMessage(
  message: string,
  actions: Array<{
    id: string;
    label: string;
    action: "book_appointment" | "view_providers" | "cancel" | "confirm";
  }>
): ActionButtonMessage {
  return {
    type: "action_buttons",
    message,
    actions,
  };
}

/**
 * Helper to create error message
 */
export function createErrorMessage(
  message: string,
  errorCode?: string,
  recoveryActions?: Array<{ id: string; label: string }>
): ErrorMessage {
  return {
    type: "error",
    message,
    errorCode,
    recoveryActions,
  };
}

/**
 * Helper to create info/success message
 */
export function createInfoMessage(
  message: string,
  icon?: "check" | "info" | "warning",
  isSuccess = false
): InfoMessage {
  return {
    type: isSuccess ? "success" : "info",
    message,
    icon,
  };
}
