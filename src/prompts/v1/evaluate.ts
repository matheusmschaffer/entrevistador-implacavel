import type { GraphState } from "../../graph/graph.ts";
import personalities from "./personalities.json" with { type: "json" };

function formatHistory(state: GraphState): string {
  return (state.messages ?? [])
    .map(m => `${m.type === "human" ? "Candidato" : "Entrevistador"}: ${m.content}`)
    .join("\n") || "Nenhuma interação ainda.";
}

export function buildEvaluatePrompts(
  state: GraphState,
  lastQuestion: string,
  candidateAnswer: string,
) {
  const evalConfig = personalities.evaluation_prompt;

  const systemPrompt = JSON.stringify({
    role:       evalConfig.identidade,
    tarefa:     evalConfig.tarefa,
    criterios:  evalConfig.criterios,

    contexto: {
      vaga:               state.job_title ?? "",
      score_atual:        state.internal_score ?? 50,
      pergunta_feita:     lastQuestion,
      resposta_candidato: candidateAnswer,
      historico:          formatHistory(state),
    },

    regras: [
      ...evalConfig.regras,
      "Tópicos já cobertos: " + ((state.topics_covered ?? []).join(", ") || "nenhum"),
    ],
  });

  const userPrompt = JSON.stringify({
    pergunta_feita:     lastQuestion,
    resposta_candidato: candidateAnswer,
    instrucao:          "Avalie a resposta e retorne o JSON estruturado conforme o schema.",
  });

  return { systemPrompt, userPrompt };
}