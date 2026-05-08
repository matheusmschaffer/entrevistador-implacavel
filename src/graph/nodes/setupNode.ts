import { AIMessage } from "@langchain/core/messages";
import Firecrawl from "@mendable/firecrawl-js";
import { OpenRouterService } from "../../services/openrouterService.ts";
import type { GraphState } from "../graph.ts";
import personalities from "../../prompts/v1/personalities.json" with { type: "json" };

const firecrawl = new Firecrawl({
  apiKey: process.env.FIRECRAWL_API_KEY!,
});

async function searchJobCriteria(jobTitle: string): Promise<string> {
  try {
    const response = await firecrawl.search(
      `requisitos técnicos vaga ${jobTitle} skills obrigatórios`,
      { limit: 5 }
    );

    const results = response.web ?? [];
    if (results.length === 0) throw new Error("No web results found");

    return results
      .map((r: any, i: number) => `[${i + 1}] ${r.title}: ${r.description}`)
      .join("\n\n");

  } catch (error) {
    console.warn("⚠️  Busca web indisponível, usando critérios genéricos.");
    return "Critérios gerais de mercado.";
  }
}

export function createSetupNode(llmClient: OpenRouterService) {
  return async (state: GraphState): Promise<Partial<GraphState>> => {
    const id = state.personality_id ?? "gentil";
    const p  = personalities.personalities[id as keyof typeof personalities.personalities];

    // Busca critérios reais da vaga no mercado
    let ragCriteria = await searchJobCriteria(state.job_title!);


    const intro = new AIMessage(
      `Olá, ${state.candidate_name}. Sou ${p.interviewer_name} da ${p.company}. ` +
      `Vamos começar sua entrevista para a vaga de ${state.job_title}.`
    );

    return {
      messages:        [intro],
      phase:           "interviewing",
      question_number: 0,
      internal_score:  50,
      strengths:       [],
      weaknesses:      [],
      topics_covered:  [],
      rag_criteria:    ragCriteria,
    };
  };
}