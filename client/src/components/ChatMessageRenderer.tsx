import { ReactNode } from "react";
import { Streamdown } from "streamdown";
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  isAppointmentSchedulingMessage,
  isAppointmentConfirmationMessage,
  isProviderSelectionMessage,
  isVisitModeSelectionMessage,
  isActionButtonMessage,
  isErrorMessage,
  isInfoMessage,
  ExtendedChatMessage,
  BaseChatMessage,
} from "@shared/chatMessageTypes";
import { ChatAppointmentSlotSelector } from "./ChatAppointmentSlotSelector";

interface ChatMessageRendererProps {
  message: ExtendedChatMessage | BaseChatMessage;
  isUser?: boolean;
  onAction?: (actionId: string, data?: any) => void;
}

/**
 * Renders extended chat messages with support for appointment scheduling
 * Falls back to markdown rendering for basic text messages
 */
export function ChatMessageRenderer({
  message,
  isUser = false,
  onAction,
}: ChatMessageRendererProps): ReactNode {
  // Render appointment scheduling message
  if (isAppointmentSchedulingMessage(message)) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-gray-700">{message.message}</p>
        <ChatAppointmentSlotSelector
          provider={{
            id: message.provider.id,
            name: message.provider.name || "Provider",
            specialization: message.provider.specialization,
            visitMode: message.provider.visitMode,
            location: message.provider.location,
          }}
          slots={message.slots}
          onSlotSelected={(date, time) => {
            onAction?.("appointment_slot_selected", { date, time });
          }}
          onCancel={() => onAction?.("appointment_cancelled")}
        />
      </div>
    );
  }

  // Render appointment confirmation message
  if (isAppointmentConfirmationMessage(message)) {
    return (
      <div className="space-y-3">
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 space-y-2">
          <div className="flex items-center gap-2 text-emerald-700 font-semibold">
            <CheckCircle2 className="w-5 h-5" />
            Appointment Confirmed
          </div>
          <div className="text-sm text-emerald-600 space-y-1">
            <p>
              <strong>Provider:</strong> {message.provider.specialization}
            </p>
            <p>
              <strong>Date:</strong> {new Date(message.date).toLocaleDateString()}
            </p>
            <p>
              <strong>Time:</strong> {message.time}
            </p>
            <p>
              <strong>Mode:</strong>{" "}
              {message.visitMode === "video" ? "Video Call" : "In-Person"}
            </p>
          </div>
        </div>
        <p className="text-sm text-gray-700">{message.message}</p>
        {message.nextSteps && message.nextSteps.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 space-y-2">
            <p className="font-semibold text-sm text-blue-900">Next Steps:</p>
            <ul className="text-sm text-blue-800 space-y-1">
              {message.nextSteps.map((step, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="font-semibold">{idx + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  // Render provider selection message
  if (isProviderSelectionMessage(message)) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-gray-700">{message.message}</p>
        <div className="grid gap-2">
          {message.providers.map((provider) => (
            <Card
              key={provider.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => onAction?.("provider_selected", { providerId: provider.id })}
            >
              <CardContent className="p-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-sm">{provider.name || "Provider"}</p>
                    <p className="text-xs text-gray-600">{provider.specialization}</p>
                    {provider.bio && (
                      <p className="text-xs text-gray-500 mt-1">{provider.bio}</p>
                    )}
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {provider.visitMode === "telehealth_only" && "Video"}
                    {provider.visitMode === "in_person_only" && "In-Person"}
                    {provider.visitMode === "both" && "Flexible"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Render visit mode selection message
  if (isVisitModeSelectionMessage(message)) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-gray-700">{message.message}</p>
        <div className="grid grid-cols-2 gap-2">
          {message.availableModes.map((mode) => (
            <Button
              key={mode}
              variant="outline"
              onClick={() => onAction?.("visit_mode_selected", { visitMode: mode })}
              className="justify-center"
            >
              {mode === "video" ? "📹 Video Call" : "🏥 In-Person"}
            </Button>
          ))}
        </div>
      </div>
    );
  }

  // Render action buttons message
  if (isActionButtonMessage(message)) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-gray-700">{message.message}</p>
        <div className="grid grid-cols-2 gap-2">
          {message.actions.map((action) => (
            <Button
              key={action.id}
              variant={
                action.action === "cancel"
                  ? "outline"
                  : action.action === "confirm"
                    ? "default"
                    : "secondary"
              }
              onClick={() => onAction?.(action.id)}
              className="justify-center"
            >
              {action.label}
            </Button>
          ))}
        </div>
      </div>
    );
  }

  // Render error message
  if (isErrorMessage(message)) {
    return (
      <div className="space-y-3">
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 space-y-2">
          <div className="flex items-center gap-2 text-red-700 font-semibold">
            <AlertCircle className="w-5 h-5" />
            Error
          </div>
          <p className="text-sm text-red-600">{message.message}</p>
          {message.errorCode && (
            <p className="text-xs text-red-500">Code: {message.errorCode}</p>
          )}
        </div>
        {message.recoveryActions && message.recoveryActions.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {message.recoveryActions.map((action) => (
              <Button
                key={action.id}
                variant="outline"
                size="sm"
                onClick={() => onAction?.(action.id)}
              >
                {action.label}
              </Button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Render info/success message
  if (isInfoMessage(message)) {
    const isSuccess = message.type === "success";
    const bgColor = isSuccess ? "bg-emerald-50" : "bg-blue-50";
    const borderColor = isSuccess ? "border-emerald-200" : "border-blue-200";
    const textColor = isSuccess ? "text-emerald-700" : "text-blue-700";

    let Icon = Info;
    if (message.icon === "check") Icon = CheckCircle2;
    else if (message.icon === "warning") Icon = AlertTriangle;

    return (
      <div className={`${bgColor} border ${borderColor} rounded-lg p-3`}>
        <div className="flex items-start gap-2">
          <Icon className={`w-5 h-5 ${textColor} flex-shrink-0 mt-0.5`} />
          <p className={`text-sm ${textColor}`}>{message.message}</p>
        </div>
      </div>
    );
  }

  // Default: render as markdown text message
  const textMessage = message as BaseChatMessage;
  return (
    <div className={`text-sm ${isUser ? "text-gray-900" : "text-gray-700"}`}>
      <Streamdown>{textMessage.content}</Streamdown>
    </div>
  );
}
