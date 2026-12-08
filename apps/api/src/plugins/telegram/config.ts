import * as v from "valibot";
import { privateDestinationsAllowed } from "../../utils/assert-public-destination";

export const TELEGRAM_API_URL = "https://api.telegram.org";

export const telegramEventKeys = [
  "taskCreated",
  "taskStatusChanged",
  "taskPriorityChanged",
  "taskTitleChanged",
  "taskDescriptionChanged",
  "taskCommentCreated",
  "taskMentionCreated",
  "appointmentCreated",
  "appointmentUpdated",
] as const;

export type TelegramEventKey = (typeof telegramEventKeys)[number];

export const telegramEventsSchema = v.object(
  Object.fromEntries(
    telegramEventKeys.map((key) => [key, v.optional(v.boolean())]),
  ) as Record<
    TelegramEventKey,
    v.OptionalSchema<v.BooleanSchema<undefined>, never>
  >,
);

const telegramBotTokenSchema = v.pipe(
  v.string(),
  v.trim(),
  // Real tokens are "<bot id>:<random suffix>" where the bot id predates the
  // 8-digit era and the suffix length varies; the previous strict
  // 8-10 digits + exactly 35 chars silently rejected older-but-valid
  // integrations at dispatch time, stopping all notifications.
  v.regex(/^\d{1,10}:[A-Za-z0-9_-]{30,}$/, "Enter a valid Telegram bot token"),
);

const telegramChatIdSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1, "Chat ID is required"),
);

// A query or fragment would swallow the /bot<token>/<method> path appended later
export function isPlainServerUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      ["http:", "https:"].includes(url.protocol) &&
      !/[?#]/.test(value) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

const telegramServerUrlSchema = v.pipe(
  v.string(),
  v.url("Enter a valid Bot API server URL"),
  v.check(
    isPlainServerUrl,
    "Bot API server URL must use http or https, without a query, fragment, or credentials",
  ),
);

export const telegramConfigSchema = v.object({
  botToken: telegramBotTokenSchema,
  serverUrl: v.optional(telegramServerUrlSchema),
  chatId: telegramChatIdSchema,
  // Older stored configs may carry null for the optional fields.
  threadId: v.nullish(v.pipe(v.number(), v.integer(), v.minValue(1))),
  chatLabel: v.nullish(v.string()),
  events: v.nullish(telegramEventsSchema),
});

export type TelegramConfig = v.InferOutput<typeof telegramConfigSchema>;

export type NormalizedTelegramConfig = {
  botToken: string;
  chatId: string;
  serverUrl?: string;
  threadId?: number;
  chatLabel?: string;
  events: Record<TelegramEventKey, boolean>;
};

export const defaultTelegramEvents: Record<TelegramEventKey, boolean> = {
  taskCreated: true,
  taskStatusChanged: true,
  taskPriorityChanged: false,
  taskTitleChanged: false,
  taskDescriptionChanged: false,
  taskCommentCreated: true,
  taskMentionCreated: true,
  appointmentCreated: true,
  appointmentUpdated: true,
};

export function normalizeTelegramConfig(
  config: TelegramConfig,
): NormalizedTelegramConfig {
  return {
    botToken: config.botToken,
    chatId: config.chatId,
    serverUrl: config.serverUrl?.trim().replace(/\/+$/, "") || undefined,
    threadId:
      typeof config.threadId === "number" && Number.isFinite(config.threadId)
        ? config.threadId
        : undefined,
    chatLabel: config.chatLabel?.trim() || undefined,
    events: {
      ...defaultTelegramEvents,
      ...config.events,
    },
  };
}

// The bot token travels in the request path, so plain http is only accepted
// for servers on a private network.
export function assertTelegramTransport(serverUrl: string): void {
  if (
    new URL(serverUrl).protocol === "http:" &&
    !privateDestinationsAllowed()
  ) {
    throw new Error(
      "Bot API server URL must use https unless KANEO_ALLOW_PRIVATE_WEBHOOK_DESTINATIONS is enabled",
    );
  }
}

export function validateTelegramConfig(config: unknown): {
  valid: boolean;
  errors?: string[];
} {
  try {
    const parsed = v.parse(telegramConfigSchema, config);
    normalizeTelegramConfig(parsed);
    return { valid: true };
  } catch (error) {
    if (error instanceof v.ValiError) {
      return {
        valid: false,
        errors: error.issues.map((issue) => issue.message),
      };
    }

    return {
      valid: false,
      errors: [error instanceof Error ? error.message : "Invalid config"],
    };
  }
}
