import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import { OpenRouterService } from "../services/openrouterService.ts";
import { config } from "../config.ts";
import { buildInterviewGraph } from "./graph.ts";

export async function buildGraph() {
  const llmClient   = new OpenRouterService(config);
  const checkpointer = PostgresSaver.fromConnString(config.memory.dbUri);

  await checkpointer.setup(); // cria as tabelas necessárias automaticamente

  const graph = buildInterviewGraph(llmClient, checkpointer);

  return { graph, checkpointer };
}