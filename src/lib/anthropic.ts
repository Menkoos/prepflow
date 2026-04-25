import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const CLAUDE_MODEL = "claude-sonnet-4-6";

const DEFAULT_SYSTEM =
  "Tu es un expert en éducation française et en préparation aux concours. " +
  "Tu connais en profondeur les programmes officiels du BAC, BTS, Sciences Po, PASS, CPGE et concours de la fonction publique. " +
  "Tes réponses sont rigoureuses, structurées et toujours en français.";

type Block = { type: "text"; text: string; cache_control?: { type: "ephemeral" } };

function systemBlocks(extra?: string): Block[] {
  const blocks: Block[] = [
    { type: "text", text: DEFAULT_SYSTEM, cache_control: { type: "ephemeral" } },
  ];
  if (extra) blocks.push({ type: "text", text: extra });
  return blocks;
}

export async function askClaude(
  prompt: string,
  systemPrompt?: string,
  opts?: { maxTokens?: number }
): Promise<string> {
  const message = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: opts?.maxTokens ?? 4096,
    system: systemBlocks(systemPrompt),
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type === "text") return content.text;
  return "";
}

export async function askClaudeJSON<T>(
  prompt: string,
  systemPrompt?: string,
  opts?: { maxTokens?: number }
): Promise<T> {
  const text = await askClaude(
    prompt + "\n\nRéponds UNIQUEMENT avec du JSON valide, sans texte avant ni après, sans bloc markdown.",
    systemPrompt,
    opts
  );

  const cleaned = text
    .replace(/```json\s*/gi, "")
    .replace(/```\s*$/g, "")
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]) as T;
    throw new Error("Réponse IA non parseable en JSON");
  }
}
