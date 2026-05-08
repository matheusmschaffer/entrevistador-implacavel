import { AIMessage } from "@langchain/core/messages";
import { OpenRouterService } from "../../services/openrouterService.ts";
import type { GraphState } from "../graph.ts";
import { z } from "zod/v3";
import { buildFeedbackPrompts } from "../../prompts/v1/feedback.ts";

const FeedbackSchema = z.object({
  feedback: z.string().describe("Feedback final completo da entrevista"),
  verdict:  z.enum(["aprovado", "lista_de_espera", "reprovado"]).describe("Resultado final"),
});

export function createFeedbackNode(llmClient: OpenRouterService) {
  return async (state: GraphState): Promise<Partial<GraphState>> => {
    const { systemPrompt, userPrompt } = buildFeedbackPrompts(state);

    const result = await llmClient.generateStructured(
      userPrompt,
      systemPrompt,
      FeedbackSchema,
    );

    if (!result.success || !result.data) {
      return { phase: "done" };
    }

    const { feedback, verdict } = result.data;

    const verdictEmoji = {
      aprovado:        "✅",
      lista_de_espera: "⏳",
      reprovado:       "❌",
    }[verdict];

    const finalMessage = `${feedback}\n\n${verdictEmoji} Veredicto: ${verdict.replace("_", " ").toUpperCase()}`;

    return {
      messages:       [new AIMessage(finalMessage)],
      final_feedback: finalMessage,
      phase:          "done",
    };
  };
}