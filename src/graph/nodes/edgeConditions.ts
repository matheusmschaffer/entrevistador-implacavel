import type { GraphState } from "../graph.ts";

export function decideNextNode(state: GraphState): "question" | "feedback" {
  const current = state.question_number ?? 0;
  const max     = state.max_questions  ?? 6;
  
  console.log(`🔢 Pergunta ${current} de ${max}`); // debug

  return current >= max ? "feedback" : "question";
}