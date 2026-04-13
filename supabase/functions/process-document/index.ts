import { corsHeaders } from "../_shared/cors.ts";

type DocumentProcessingResponse = {
  status: "processing" | "ready";
  review_required: boolean;
  extraction: {
    amount: number | null;
    vendor: string | null;
    document_date: string | null;
    confidence: number;
  };
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const payload = (await request.json()) as { document_path?: string };

  if (!payload.document_path) {
    return new Response(JSON.stringify({ error: "Missing document_path." }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }

  const response: DocumentProcessingResponse = {
    status: "ready",
    review_required: true,
    extraction: {
      amount: null,
      vendor: null,
      document_date: null,
      confidence: 0.42,
    },
  };

  return new Response(JSON.stringify(response), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    status: 200,
  });
});
