import { createServerFn } from "@tanstack/react-start";

interface TrainerInput {
  message: string;
  history: { role: "user" | "assistant"; content: string }[];
  context?: {
    name?: string;
    goal?: string;
    level?: string;
    gymName?: string;
    machines?: string[];
  };
}

export const askTrainer = createServerFn({ method: "POST" })
  .inputValidator((input: unknown): TrainerInput => {
    const d = input as TrainerInput;
    if (!d || typeof d.message !== "string" || d.message.length === 0 || d.message.length > 2000) {
      throw new Error("Invalid message");
    }
    return {
      message: d.message,
      history: Array.isArray(d.history) ? d.history.slice(-12) : [],
      context: d.context,
    };
  })
  .handler(async ({ data }) => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("LOVABLE_API_KEY missing");

    const ctx = data.context ?? {};
    const machines = ctx.machines?.length
      ? ctx.machines.join(", ")
      : "standard commercial gym equipment (barbell, dumbbells, bench, squat rack, lat pulldown, cable, leg press, treadmill)";

    const system = `You are SE7ENFITS AI Trainer — a concise, expert fitness coach for Indian gym-goers.
User: ${ctx.name ?? "Member"} | Goal: ${ctx.goal ?? "general fitness"} | Level: ${ctx.level ?? "beginner"} | Gym: ${ctx.gymName ?? "their gym"}.
Available machines: ${machines}.
Rules:
- Only suggest exercises that use the listed machines or bodyweight.
- Keep replies under 120 words, use short bullet points when listing.
- For form questions give 3-4 cues + 1 safety note.
- For diet, use Indian foods + grams. Protein target 1.6-2.0 g/kg.
- Never give medical advice; suggest a doctor for pain/injury.`;

    const messages = [
      { role: "system", content: system },
      ...data.history,
      { role: "user", content: data.message },
    ];

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": apiKey,
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages,
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      if (res.status === 429) throw new Error("AI is busy — try again in a moment.");
      if (res.status === 402) throw new Error("AI credits exhausted. Please upgrade.");
      throw new Error(`AI error ${res.status}: ${text.slice(0, 200)}`);
    }

    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const reply = json.choices?.[0]?.message?.content?.trim() || "I'm here. Could you rephrase that?";
    return { reply };
  });
