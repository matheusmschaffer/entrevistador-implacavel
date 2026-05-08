import { OpenRouterService } from "../../services/openrouterService.ts";
import type { GraphState } from "../graph.ts";
import { z } from "zod/v3";
import { buildEvaluatePrompts } from "../../prompts/v1/evaluate.ts";

export const EvaluateResponseSchema = z.object({
  score_delta:              z.number().min(-15).max(15).describe("Variação do score, entre -15 e +15"),
  reason:                   z.string().describe("Motivo da avaliação em uma frase"),
  strengths_found:          z.array(z.string()).describe("Pontos fortes identificados na resposta"),
  weaknesses_found:         z.array(z.string()).describe("Gaps ou pontos fracos identificados"),
  suggested_followup_topic: z.string().describe("Tópico sugerido para explorar na próxima pergunta"),
});

export type EvaluateResponse = z.infer<typeof EvaluateResponseSchema>;

export function createEvaluateNode(llmClient: OpenRouterService) {
  return async (state: GraphState): Promise<Partial<GraphState>> => {
    const messages   = state.messages ?? [];
    const lastHuman  = [...messages].reverse().find(m => m._getType() === "human");
    const lastAI     = [...messages].reverse().find(m => m._getType() === "ai");

    // Sem resposta do candidato ainda (primeiro invoke = setup)
    if (!lastHuman) return {};

    const { systemPrompt, userPrompt } = buildEvaluatePrompts(
      state,
      lastAI?.content as string  ?? "",
      lastHuman.content as string,
    );

    const result = await llmClient.generateStructured(
      userPrompt,
      systemPrompt,
      EvaluateResponseSchema,
    );

    if (!result.success || !result.data) return {};

    const { score_delta, strengths_found, weaknesses_found, suggested_followup_topic } = result.data;

    return {
      internal_score:           Math.min(100, Math.max(0, (state.internal_score ?? 50) + score_delta)),
      strengths:                [...(state.strengths ?? []), ...strengths_found],
      weaknesses:               [...(state.weaknesses ?? []), ...weaknesses_found],
      suggested_followup_topic: suggested_followup_topic,
      topics_covered:           [...(state.topics_covered ?? []), suggested_followup_topic],
    };
  };
}