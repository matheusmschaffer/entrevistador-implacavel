import type { GraphState } from "../../graph/graph.ts";
import personalities from "./personalities.json" with { type: "json" };

function formatHistory(state: GraphState): string {
  return (state.messages ?? [])
    .map(m => `${m.type === "human" ? "Candidato" : "Entrevistador"}: ${m.content}`)
    .join("\n") || "Nenhuma interação ainda.";
}

export function buildFeedbackPrompts(state: GraphState) {
  const id = state.personality_id ?? "gentil";
  const p  = personalities.personalities[id];
  const feedbackConfig = personalities.feedback_prompts[id as keyof typeof personalities.feedback_prompts];

  const verdict =
    (state.internal_score ?? 50) >= 70 ? "aprovado" :
    (state.internal_score ?? 50) >= 45 ? "lista_de_espera" :
                                          "reprovado";

  const systemPrompt = JSON.stringify({
    role:        `Você é ${p.interviewer_name} da ${p.company}`,
    personalidade: p.system_prompt,

    tarefa: [
      "Dar o feedback final da entrevista com base no histórico completo",
      "Manter RIGOROSAMENTE o tom e a personalidade do entrevistador durante todo o feedback",
      "O feedback deve parecer humano — não uma lista de tópicos",
      `O veredicto calculado é: ${verdict} (score final: ${state.internal_score ?? 50}/100)`,
    ],

    instrucoes_da_personalidade: feedbackConfig.instrucoes,

    contexto: {
      candidato:     state.candidate_name ?? "candidato",
      vaga:          state.job_title ?? "",
      score_final:   state.internal_score ?? 50,
      pontos_fortes: state.strengths ?? [],
      pontos_fracos: state.weaknesses ?? [],
      historico:     formatHistory(state),
    },

    regra_critica: "O campo 'feedback' deve ser o texto completo do feedback. O campo 'verdict' deve ser exatamente: aprovado, lista_de_espera ou reprovado.",
  });

  const userPrompt = JSON.stringify({
    instrucao:   "Gere o feedback final da entrevista conforme as instruções do sistema.",
    candidato:   state.candidate_name ?? "candidato",
    vaga:        state.job_title ?? "",
    score_final: state.internal_score ?? 50,
  });

  return { systemPrompt, userPrompt };
}