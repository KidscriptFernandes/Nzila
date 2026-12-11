import { useState } from "react";
import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import type { Locale, PlaceMessageDTO } from "@nzila/shared";
import { Avatar } from "@/components/ui/Avatar";
import { mediaUrl } from "@/lib/api";
import { apiErrorMessage } from "@/lib/errors";
import { useTranslatePlaceMessage } from "@/features/places/hooks";
import { cn } from "@/lib/utils";

export function PlaceChatMessage({
  message,
  own,
  time,
  compact,
  targetLanguage,
}: {
  message: PlaceMessageDTO;
  own: boolean;
  time: string;
  compact: boolean;
  targetLanguage: Locale;
}) {
  const { t } = useTranslation();
  const translate = useTranslatePlaceMessage(message.placeId);
  const [translations, setTranslations] = useState<Partial<Record<Locale, string>>>({});
  const [showTranslation, setShowTranslation] = useState(false);
  const translatedText = translations[targetLanguage];

  const roleLabel =
    message.authorRole === "assistant"
      ? t("placeChat.roleAssistant")
      : message.authorRole === "admin"
        ? t("placeChat.roleAdmin")
        : message.authorRole === "driver"
          ? t("placeChat.roleDriver")
          : null;

  const toggleTranslation = () => {
    if (translatedText) {
      setShowTranslation((current) => !current);
      return;
    }

    translate.mutate(
      { text: message.body, targetLanguage },
      {
        onSuccess: ({ translatedText: result }) => {
          setTranslations((current) => ({ ...current, [targetLanguage]: result }));
          setShowTranslation(true);
        },
      },
    );
  };

  return (
    <View
      className={cn("gap-1", own ? "items-end self-end" : "items-start self-start")}
      style={{ maxWidth: compact ? "86%" : 540 }}
    >
      {!own ? (
        <View className="flex-row items-center gap-2 pl-1">
          <Avatar name={message.authorName} size={26} />
          <Text className="font-body-semi text-xs text-ink dark:text-nzila-sand">
            {message.authorName}
          </Text>
          {roleLabel ? (
            <Text className="font-body text-[10px] text-nzila-red dark:text-nzila-gold">
              {roleLabel}
            </Text>
          ) : null}
        </View>
      ) : null}

      <View
        className={cn(
          "rounded-2xl px-4 py-2.5",
          own
            ? "rounded-br-md bg-nzila-red"
            : "rounded-bl-md border border-line bg-surface dark:border-night-line dark:bg-coal",
        )}
      >
        {message.photoUrl ? (
          <Image
            source={{ uri: mediaUrl(message.photoUrl) }}
            resizeMode="cover"
            style={{
              width: compact ? 220 : 300,
              maxWidth: "100%",
              aspectRatio: 4 / 3,
              borderRadius: 12,
              marginBottom: message.body ? 8 : 0,
            }}
          />
        ) : null}
        {message.body ? (
          <Text
            className={cn(
              "font-body text-sm leading-5",
              own ? "text-white" : "text-ink dark:text-nzila-sand",
            )}
          >
            {message.body}
          </Text>
        ) : null}
        {showTranslation && translatedText ? (
          <View
            className={cn(
              "mt-2 border-t pt-2",
              own ? "border-white/30" : "border-line dark:border-night-line",
            )}
          >
            <Text
              className={cn(
                "mb-1 font-body text-[10px]",
                own ? "text-white/80" : "text-ink-soft dark:text-night-muted",
              )}
            >
              {t("placeChat.translationLabel")}
            </Text>
            <Text
              className={cn(
                "font-body text-sm leading-5",
                own ? "text-white" : "text-ink dark:text-nzila-sand",
              )}
            >
              {translatedText}
            </Text>
          </View>
        ) : null}
      </View>

      {message.body ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(
            translatedText && showTranslation
              ? "placeChat.showOriginal"
              : translatedText
                ? "placeChat.showTranslation"
                : "placeChat.translate",
          )}
          accessibilityState={{ busy: translate.isPending, disabled: translate.isPending }}
          disabled={translate.isPending}
          onPress={toggleTranslation}
          className="min-h-8 flex-row items-center gap-1 px-1 active:opacity-70"
        >
          {translate.isPending ? <ActivityIndicator size="small" /> : null}
          <Text className="font-body-semi text-[11px] text-nzila-red dark:text-nzila-gold">
            {t(
              translatedText && showTranslation
                ? "placeChat.showOriginal"
                : translatedText
                  ? "placeChat.showTranslation"
                  : translate.isPending
                    ? "placeChat.translating"
                    : "placeChat.translate",
            )}
          </Text>
        </Pressable>
      ) : null}
      {translate.isError ? (
        <Text className="px-1 font-body text-[11px] text-nzila-red">
          {apiErrorMessage(translate.error, t)}
        </Text>
      ) : null}

      <Text className="px-1 font-body text-[10px] text-ink-soft dark:text-night-muted">
        {time}
      </Text>
    </View>
  );
}
