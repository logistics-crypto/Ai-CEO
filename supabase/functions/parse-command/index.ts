import { corsHeaders } from "../_shared/cors.ts";

type ParseResult = {
  action: "log_payment" | "create_meeting" | "unknown";
  review_required: boolean;
  fields: Record<string, string | number | null>;
};

function parseMoney(rawText: string) {
  const moneyMatch = rawText.match(/(\d[\d,\.]*)\s*(m|million)?/i);
  if (!moneyMatch) {
    return null;
  }

  const numericValue = Number(moneyMatch[1].replaceAll(",", ""));
  if (Number.isNaN(numericValue)) {
    return null;
  }

  return moneyMatch[2] ? numericValue * 1_000_000 : numericValue;
}

function parseCommand(text: string): ParseResult {
  const trimmed = text.trim();
  const lowered = trimmed.toLowerCase();

  if (lowered.startsWith("paid")) {
    const amount = parseMoney(trimmed);
    const projectMatch = trimmed.match(/to\s+(.+)$/i);

    return {
      action: "log_payment",
      review_required: true,
      fields: {
        amount,
        project_name: projectMatch?.[1] ?? null,
        source_text: trimmed,
      },
    };
  }

  if (lowered.startsWith("meet ") || lowered.startsWith("meeting ")) {
    return {
      action: "create_meeting",
      review_required: true,
      fields: {
        source_text: trimmed,
      },
    };
  }

  return {
    action: "unknown",
    review_required: true,
    fields: {
      source_text: trimmed,
    },
  };
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const { text } = (await request.json()) as { text?: string };

  if (!text) {
    return new Response(JSON.stringify({ error: "Missing command text." }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }

  const result = parseCommand(text);

  return new Response(JSON.stringify(result), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    status: 200,
  });
});
