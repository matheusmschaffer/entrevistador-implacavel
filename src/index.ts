import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { HumanMessage } from "@langchain/core/messages";
import { buildGraph } from "./graph/factory.ts";
import type { GraphState } from "./graph/graph.ts";

const rl = createInterface({ input: stdin, output: stdout });

async function ask(question: string): Promise<string> {
  return (await rl.question(question)).trim();
}

async function selectPersonality(): Promise<"gentil" | "cetico" | "sadista" | "michael"> {
  console.log("\nEscolha o modo de entrevista:");
  console.log("  1) 😊  RH Gentil        — Ana Paula (People First Co.)");
  console.log("  2) 😤  Tech Lead Cético  — Ricardo Motta (HardScale Systems)");
  console.log("  3) 😈  RH Sadista        — Dr. Volkov (Prometheus Corp.)");
  console.log("  4) 😎  Melhor chefe do mundo — Dr Michael Scott (Dunder Mifflin Inc)");

  const choice = await ask("\nOpção [1/2/3/4]: ");

  const map: Record<string, "gentil" | "cetico" | "sadista" | "michael"> = {
    "1": "gentil",
    "2": "cetico",
    "3": "sadista",
    "4": "michael",
  };

  return map[choice] ?? "gentil";
}

async function main(): Promise<void> {
  try {
    console.log("\n" + "═".repeat(60));
    console.log("  🎭  ENTREVISTADOR IMPLACÁVEL");
    console.log("  Sobreviva à entrevista. Ou aprenda tentando.");
    console.log("═".repeat(60));

    const candidate_name  = await ask("\nSeu nome: ");
    const job_title       = await ask("Vaga desejada: ");
    const personality_id  = await selectPersonality();

    console.log("\n⏳  Preparando sua entrevista...\n");

    const { graph } = await buildGraph();

    const config = {
      configurable: { thread_id: `interview-${Date.now()}` },
    };

// Fase 1: setup + primeira pergunta
let state = await graph.invoke(
  {
    candidate_name,
    job_title,
    personality_id,
    max_questions: 6,
    messages:      [],
    question_number: 0,
    phase: "setup",
  },
  config,
) as GraphState;

// msg[0] = saudação (setupNode), msg[1] = primeira pergunta (questionNode)

  console.log(`\n🎤  ${state.messages[0].content}\n\n`);


let last = [...(state.messages)].reverse().find(m => m.type === "ai");
if (last) console.log(`\n🎤  ${last.content}\n`);

// Fase 2: loop
while (state.phase !== "done") {
  const answer = await ask("Você: ");
  if (!answer.trim()) continue;
  if (answer.toLowerCase() === "sair") break;

  // Primeiro atualiza o state com a resposta do candidato
  await graph.updateState(
    config,
    { messages: [new HumanMessage(answer)] },
  );

  // Depois resume de onde parou (o evaluate roda agora)
  state = await graph.invoke(null, config) as GraphState;

  last = [...(state.messages)].reverse().find(m => m.type === "ai");
  if (last) console.log(`\n🎤  ${last.content}\n`);
}

    // ── Fase 3: encerramento ───────────────────────────────────────
    console.log("\n" + "─".repeat(60));
    console.log(`📊  Score final: ${state.internal_score ?? 50}/100`);
    console.log(`✅  Pontos fortes:      ${(state.strengths  ?? []).join(" | ") || "—"}`);
    console.log(`⚠️   Pontos de melhoria: ${(state.weaknesses ?? []).join(" | ") || "—"}`);
    console.log("─".repeat(60) + "\n");

    rl.close();

  } catch (error) {
    console.error("\n❌ Erro fatal:", (error as Error).message);
    console.error("Stack:", (error as Error).stack);
    process.exit(1);
  }
}

main();