import { AIMessage } from "@langchain/core/messages";
import { OpenRouterService } from "../../services/openrouterService.ts";
import type { GraphState } from "../graph.ts";
import { z } from "zod/v3";
import { buildQuestionPrompts } from "../../prompts/v1/question.ts";

const QuestionSchema = z.object({
  question: z.string().describe("A próxima pergunta da entrevista, como o personagem falaria"),
});

export function createQuestionNode(llmClient: OpenRouterService) {
  return async (state: GraphState): Promise<Partial<GraphState>> => {
    const { systemPrompt, userPrompt } = buildQuestionPrompts(state);

    const result = await llmClient.generateStructured(
      userPrompt,
      systemPrompt,
      QuestionSchema,
    );

    if (!result.success || !result.data) return {};

    return {
      messages:        [new AIMessage(result.data.question)],
      question_number: (state.question_number ?? 0) + 1,
      phase:           "interviewing",
    };
  };
}