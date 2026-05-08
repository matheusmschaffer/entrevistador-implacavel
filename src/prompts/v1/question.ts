import type { GraphState } from "../../graph/graph.ts";
import personalities from "./personalities.json" with { type: "json" };

function formatHistory(state: GraphState): string {
  return (state.messages ?? [])
    .map(m => `${m.type === "human" ? "Candidato" : "Entrevistador"}: ${m.content}`)
    .join("\n") || "Nenhuma interação ainda.";
}

export function buildQuestionPrompts(state: GraphState) {
  const id = state.personality_id ?? "gentil";
  const p  = personalities.personalities[id as keyof typeof personalities.personalities];

  const systemPrompt = JSON.stringify({
    role: `${p.interviewer_name} da ${p.company} — ${p.label}`,

    personalidade: p.system_prompt,

    contexto_da_entrevista: {
      vaga:               state.job_title ?? "",
      candidato:          state.candidate_name ?? "",
      pergunta_atual:     (state.question_number ?? 0) + 1,
      total_perguntas:    state.max_questions ?? 6,
      topicos_cobertos:   (state.topics_covered ?? []).join(", ") || "nenhum ainda",
      topico_sugerido:    state.suggested_followup_topic || "livre escolha",
      historico:          formatHistory(state),
      criterios_da_vaga:  state.rag_criteria || "Critérios gerais de mercado.",
    },

    regras: [
      "Faça APENAS uma pergunta por vez",
      "Faça perguntas descritivas, de respostas curtas e não técnicas, focadas em entender o entendimento conceitual do candidato.",
      "NUNCA repita tópicos já cobertos",
      "NUNCA quebre o personagem",
      "NUNCA adicione preâmbulos como 'Claro!' ou 'Ótima resposta!'",
      "A pergunta deve ser diretamente relacionada ao histórico da conversa",
      "Gere sempre uma pergunta NOVA e ORIGINAL — NUNCA copie as frases_caracteristicas literalmente",
      "Use as frases_caracteristicas apenas como referência de TOM, não como perguntas prontas",
    ],

    exemplos_de_formato: [
      {
        nota: "Estes exemplos mostram APENAS o tom e o estilo — gere sempre uma pergunta nova baseada no histórico real",
        abertura_tipica: p.system_prompt.frases_caracteristicas[0],
        instrucao: "Inspire-se no tom acima mas crie uma pergunta completamente original para a vaga e o histórico atual",
      },
    ],
  });

  const userPrompt = JSON.stringify({
    instrucao: "Gere APENAS a próxima pergunta da entrevista. Sem introdução, sem contexto, sem explicação. Apenas a pergunta. A pergunta deve ser NOVA e ORIGINAL — nunca copie exemplos.",
    topico_sugerido: state.suggested_followup_topic || "livre escolha",
    historico_recente: formatHistory(state),
  });

  return { systemPrompt, userPrompt };
}