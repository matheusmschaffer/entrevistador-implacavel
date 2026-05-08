import { StateGraph, START, END, MessagesZodMeta } from "@langchain/langgraph";
import { withLangGraph } from "@langchain/langgraph/zod";
import { z } from "zod/v3";
import type { BaseMessage } from "@langchain/core/messages";
import { OpenRouterService } from "../services/openrouterService.ts";
import { createSetupNode } from "./nodes/setupNode.ts";
import { createQuestionNode } from "./nodes/questionNode.ts";
import { createEvaluateNode } from "./nodes/evaluateNode.ts";
import { createFeedbackNode } from "./nodes/feedbackNode.ts";
import { decideNextNode } from "./nodes/edgeConditions.ts";
import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";

export const InterviewStateAnnotation = z.object({
  messages: withLangGraph(z.custom<BaseMessage[]>(), MessagesZodMeta),
  job_title:                z.string().optional(),
  candidate_name:           z.string().optional(),
  personality_id:           z.enum(["gentil", "cetico", "sadista", "michael"]).optional(),
  question_number:          z.number().optional(),
  max_questions:            z.number().optional(),
  internal_score:           z.number().optional(),
  strengths:                z.array(z.string()).optional(),
  weaknesses:               z.array(z.string()).optional(),
  topics_covered:           z.array(z.string()).optional(),
  suggested_followup_topic: z.string().optional(),
  phase:                    z.enum(["setup", "interviewing", "feedback", "done"]).optional(),
  final_feedback:           z.string().optional(),
  rag_criteria: z.string().optional(),
});

export type GraphState = z.infer<typeof InterviewStateAnnotation>;

export function buildInterviewGraph(llmClient: OpenRouterService, checkpointer: PostgresSaver) {
  const graph = new StateGraph(InterviewStateAnnotation)
    .addNode("setup",    createSetupNode(llmClient))
    .addNode("question", createQuestionNode(llmClient))
    .addNode("evaluate", createEvaluateNode(llmClient))
    .addNode("feedback", createFeedbackNode(llmClient))

    .addEdge(START, "setup")
    .addEdge("setup", "question")
    .addEdge("question", "evaluate")

    .addConditionalEdges("evaluate", decideNextNode, {
      question: "question",
      feedback: "feedback",
    })

    .addEdge("feedback", END);

  return graph.compile({
  checkpointer,
  interruptBefore: ["evaluate"],
});
}