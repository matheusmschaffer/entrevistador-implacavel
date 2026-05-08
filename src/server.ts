import { HumanMessage } from "@langchain/core/messages";
import { buildGraph } from "./graph/factory.ts";
import Fastify from "fastify";

const fastify = Fastify({ logger: true });

export const createServer = async () => {
  const { graph } = await buildGraph();

  fastify.post("/interview/start", {
    schema: {
      body: {
        type: "object",
        required: ["candidate_name", "job_title", "personality_id"],
        properties: {
          candidate_name: { type: "string", minLength: 1 },
          job_title:      { type: "string", minLength: 1 },
          personality_id: { type: "string", enum: ["gentil", "cetico", "sadista"] },
          max_questions:  { type: "number", minimum: 3, maximum: 10 },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const { candidate_name, job_title, personality_id, max_questions } =
        request.body as {
          candidate_name: string;
          job_title:      string;
          personality_id: "gentil" | "cetico" | "sadista";
          max_questions?: number;
        };

      const threadId = `interview-${Date.now()}`;
      const config   = { configurable: { thread_id: threadId } };

      const state = await graph.invoke(
        {
          candidate_name,
          job_title,
          personality_id,
          max_questions: max_questions ?? 6,
          messages:      [],
        },
        config,
      );

      return {
        thread_id:    threadId,
        phase:        state.phase,
        messages:     state.messages,
        question_number: state.question_number,
      };

    } catch (error) {
      console.error("❌ Erro ao iniciar entrevista:", error);
      return reply.status(500).send({ error: "Erro ao iniciar entrevista." });
    }
  });

  fastify.post("/interview/answer", {
    schema: {
      body: {
        type: "object",
        required: ["thread_id", "answer"],
        properties: {
          thread_id: { type: "string" },
          answer:    { type: "string", minLength: 1 },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const { thread_id, answer } = request.body as {
        thread_id: string;
        answer:    string;
      };

      const config = { configurable: { thread_id } };

      const state = await graph.invoke(
        { messages: [new HumanMessage(answer)] },
        config,
      );

      return {
        thread_id,
        phase:           state.phase,
        messages:        state.messages,
        question_number: state.question_number,
        internal_score:  state.internal_score,
        final_feedback:  state.final_feedback ?? null,
      };

    } catch (error) {
      console.error("❌ Erro ao processar resposta:", error);
      return reply.status(500).send({ error: "Erro ao processar resposta." });
    }
  });

  return fastify;
};

// ── Entrypoint ────────────────────────────────────────────────────────────────
const app = await createServer();

app.listen({ port: 3000, host: "0.0.0.0" }, (err) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log("\n🎭  Entrevistador Implacável — servidor rodando");
  console.log("📡  http://localhost:3000\n");
  console.log("Rotas disponíveis:");
  console.log("  POST /interview/start   → inicia uma entrevista");
  console.log("  POST /interview/answer  → envia resposta do candidato\n");
});