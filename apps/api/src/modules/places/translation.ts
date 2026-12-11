import type { Locale } from "@nzila/shared";
import { env } from "../../config/env";
import { AppError } from "../../lib/errors";

type LibreTranslateResponse = {
  translatedText?: unknown;
};

export async function translatePlaceMessage(
  text: string,
  targetLanguage: Locale,
): Promise<string> {
  if (!env.LIBRETRANSLATE_URL) {
    throw new AppError(
      503,
      "TRANSLATION_NOT_CONFIGURED",
      "A tradução ainda não está configurada.",
    );
  }

  const endpoint = new URL(
    "translate",
    `${env.LIBRETRANSLATE_URL.replace(/\/+$/, "")}/`,
  );
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        q: text,
        source: "auto",
        target: targetLanguage === "pt-AO" ? "pt" : targetLanguage,
        format: "text",
        ...(env.LIBRETRANSLATE_API_KEY
          ? { api_key: env.LIBRETRANSLATE_API_KEY }
          : {}),
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new AppError(
        502,
        "TRANSLATION_FAILED",
        "Não foi possível traduzir a mensagem.",
      );
    }

    const payload = (await response.json()) as LibreTranslateResponse;
    const translatedText = payload.translatedText;
    if (typeof translatedText !== "string" || translatedText.length === 0) {
      throw new AppError(
        502,
        "TRANSLATION_FAILED",
        "Não foi possível traduzir a mensagem.",
      );
    }

    return translatedText;
  } catch (error) {
    if (error instanceof AppError) throw error;

    throw new AppError(
      502,
      "TRANSLATION_FAILED",
      "Não foi possível traduzir a mensagem.",
    );
  } finally {
    clearTimeout(timeout);
  }
}
