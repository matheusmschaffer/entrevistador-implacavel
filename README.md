# 🎭 Entrevistador Implacável

> *"Sobreviva à entrevista mais cruel da sua vida — ou aprenda algo útil tentando."*

Um agente de IA que conduz entrevistas de emprego reais, avalia suas respostas em tempo real com um **avaliador silencioso**, busca critérios da vaga ao vivo na web, e entrega um feedback dramático no final. Quatro personalidades. Seis perguntas. Sem piedade.

---

## 🎬 Demo

```
╔══════════════════════════════════════════════════════════╗
║          🎭  ENTREVISTADOR IMPLACÁVEL  🎭                ║
║      Sobreviva à entrevista. Ou aprenda tentando.        ║
╚══════════════════════════════════════════════════════════╝

Seu nome: Matheus
Vaga desejada: Engenheiro JavaScript Sênior

Escolha o modo de entrevista:
  1) 😊  RH Gentil        — Ana Paula (People First Co.)
  2) 😤  Tech Lead Cético  — Ricardo Motta (HardScale Systems)
  3) 😈  RH Sadista        — Dr. Volkov (Prometheus Corp.)
  4) 🏆  Michael Scott     — Michael Scott (Dunder Mifflin)

🔍  Buscando critérios da vaga no mercado...
⏳  Preparando sua entrevista com Ricardo Motta...

🎤  3 anos de experiência com Node.js. Me dê um exemplo concreto
    de quando você precisou lidar com backpressure em streams —
    e o que aconteceu quando ignorou.
```

---

## 📜 Transcrições Reais

### Modo 😈 RH Sadista — Vaga: Product Manager

> **Dr. Volkov:** Interessante que você apareceu hoje especificamente. Diga-me — se o seu roadmap fosse um prato de comida, qual seria, e o que isso revela sobre sua visão de produto?
>
> **Candidato:** Seria uma feijoada. Muitos ingredientes, cada um com seu papel, mas o resultado é maior que a soma das partes.
>
> **Dr. Volkov:** Fascinante. Ninguém tinha respondido assim... ainda. Nossos dados internos mostram que 68% dos candidatos escolhem sushi — o que é preocupante. Avancemos. Você tem 30 segundos para me convencer de que o seu maior fracasso profissional foi, na verdade, um presente para a empresa. Pode começar.

---

> **Dr. Volkov:** *(pausa de 4 segundos)* Última questão: o que você faria no seu primeiro dia se descobrisse que a empresa inteira discorda da sua contratação?
>
> **Candidato:** Conversaria individualmente com cada pessoa para entender as preocupações...
>
> **Dr. Volkov:** Sim, sim. Mas a parte interessante é outra. *[anota algo]* A Prometheus tem interesse em continuar esse experimento.

---

### Modo 🏆 Michael Scott — Vaga: Analista de Dados

> **Michael Scott:** Primeiro de tudo, obrigado por aparecer. Isso já coloca você à frente de 40% dos candidatos que eu imaginei que viriam. Agora, pergunta importante: se você fosse um tipo de macarrão, qual seria e por quê? Eu seria um espaguete — longo, versátil, e todo mundo ama.
>
> **Candidato:** Seria um fusilli — consigo segurar bem os dados em volta.
>
> **Michael Scott:** EXATAMENTE o que eu sempre digo sobre fusilli! Isso é o que ela disse. Não, espera, não faz sentido aqui. Mas adorei! Próxima pergunta: você já usou Excel? Eu uso Excel. Sou praticamente um hacker.

---

### Modo 😤 Tech Lead Cético — Vaga: Backend Engineer

> **Ricardo Motta:** Você mencionou microsserviços. Como lida com consistência eventual entre serviços?
>
> **Dev:** Uso eventos de domínio e RabbitMQ como fila de mensagens...
>
> **Ricardo Motta:** Razoável. E quando o consumidor cai no meio do processamento de uma mensagem crítica — o que acontece com o estado?
>
> **Dev:** Implemento idempotência e uso dead-letter queues para reprocessamento...
>
> **Ricardo Motta:** *...* Você já implementou saga pattern? Descreva o fluxo de compensação quando o terceiro serviço falha.

---

## 🏗️ Arquitetura

```
[START]
   │
   ▼
[setup_node]      → carrega personalidade + busca critérios da vaga (Firecrawl)
   │
   ▼
[question_node]   → gera pergunta usando system_prompt da personalidade + RAG context
   │
   ▼
   ← candidato responde →
   │
   ▼
[evaluate_node]   → avaliador silencioso: atualiza score, strengths, weaknesses
   │
   ▼
[decide_node] ────→ question_number < max? → [question_node]
   │
   └────────────→ fim? → [feedback_node] → [END]
```

### Estado do Grafo (`InterviewState`)

| Campo                        | Tipo            | Descrição |
|------------------------------|-----------------|---|
| `messages`                   | `BaseMessage[]` | Histórico completo (append reducer) |
| `personality_id`             | `enum`          | `gentil \| cetico \| sadista \| michael` |
| `question_number`            | `number`        | Contador de perguntas |
| `max_questions`              | `number`        | Limite configurável (padrão: 6) |
| `internal_score`             | `number`        | Score 0–100 (invisível ao candidato) |
| `strengths`                  | `string[]`      | Acumulados pelo evaluate_node |
| `weaknesses`                 | `string[]`      | Acumulados pelo evaluate_node |
| `suggested_followup_topic`   | `string`        | Tópico sugerido pelo avaliador |
| `rag_criteria`               | `string`        | Critérios buscados via Firecrawl |
| `phase`                      | `enum`          | `setup → interviewing → done` |

---

## 🤖 As Personalidades

| | Ana Paula 😊 | Ricardo Motta 😤 | Dr. Volkov 😈 | Michael Scott 🏆 |
|---|---|---|---|---|
| **Empresa** | People First Co. | HardScale Systems | Prometheus Corp. | Dunder Mifflin |
| **Estilo** | Calorosa, valida antes de questionar | Direto, tecnicamente implacável | Enigmático, psicologicamente teatral | Caótico, bem-intencionado, desastroso |
| **Pergunta típica** | "Pode me contar mais sobre isso?" | "Para. Em uma frase." | "Se você fosse um algoritmo de compressão, qual seria?" | "Se você fosse um tipo de macarrão, qual seria?" |
| **Aprovado** | "Que perspectiva incrível! Adorei!" | "Razoável. Você passa." | "A Prometheus tem interesse em continuar esse experimento." | "Você é quase tão bom quanto eu. Quase." |
| **Reprovado** | "Entendo, talvez num próximo momento..." | "Faltou muito. Não estamos alinhados." | "Você respondeu exatamente o que esperávamos. Infelizmente." | "Ei, eu também fui rejeitado uma vez. Por uma pizza. Longa história." |

---

## 🛠️ Stack Técnica

| Camada | Tecnologia |
|---|---|
| **Orquestração** | LangGraph (StateGraph + conditional edges + interrupt) |
| **LLM** | OpenRouter — modelo configurável |
| **Web Search** | Firecrawl API — busca critérios reais da vaga |
| **Structured Output** | Zod schema via `generateJson` |
| **Checkpointing** | PostgresSaver (estado persistido entre invocações) |
| **Runtime** | Node.js 22 com `--experimental-strip-types` |
| **Linguagem** | TypeScript (sem transpilação) |
| **Banco** | PostgreSQL via Docker |

---

## 🚀 Como Rodar

### 1. Clone e instale

```bash
git clone https://github.com/matheusmschaffer/entrevistador-implacavel
cd entrevistador-implacavel
npm install
```

### 2. Configure o `.env`

```bash
cp .env.example .env
```

```env
OPENROUTER_API_KEY=sk-or-...
FIRECRAWL_API_KEY=fc-...

PGHOST=localhost
PGPORT=5432
PGDATABASE=entrevistador
PGUSER=postgres
PGPASSWORD=postgres
```

### 3. Suba o banco

```bash
npm run docker:up
```

### 4. Rode

```bash
# Terminal interativo
npm start

# API REST (para LangGraph Studio)
npm run server

# LangGraph Studio
npm run langgraph:serve
```

---

## 📁 Estrutura do Projeto

```
src/
├── graph/
│   ├── nodes/
│   │   ├── setupNode.ts        # Busca web + inicializa estado
│   │   ├── questionNode.ts     # Gera pergunta via personalidade
│   │   ├── evaluateNode.ts     # Avaliador silencioso (JSON estruturado)
│   │   ├── feedbackNode.ts     # Feedback final dramático
│   │   └── edgeConditions.ts  # Router: mais perguntas ou feedback?
│   ├── factory.ts              # buildGraph() com checkpointer
│   └── graph.ts                # StateGraph + Zod schema
├── prompts/v1/
│   ├── question.ts             # Monta prompt de pergunta
│   ├── evaluate.ts             # Monta prompt do avaliador
│   ├── feedback.ts             # Monta prompt de feedback
│   └── personalities.json     # Personalidades — fonte de verdade
├── services/
│   └── openrouterService.ts   # generateJson + generate
├── config.ts
├── index.ts                    # CLI interativo
└── server.ts                   # API Fastify para LangGraph Studio
```

---

## 💡 Decisões de Design

**Por que um `evaluate_node` separado?**
O entrevistador não "sabe" a nota — ele só conhece o histórico. O avaliador é uma chain separada e fria que retorna JSON estruturado com `score_delta`, `strengths_found`, `weaknesses_found` e `suggested_followup_topic`. Isso simula como avaliações reais funcionam.

**Por que `score_delta` em vez de score absoluto?**
O Zod schema do estado usa um reducer que aplica `current + delta` automaticamente. Isso evita que dois nodes atualizem o score simultaneamente e garante que o histórico de pontuação seja naturalmente cumulativo.

**Por que `suggested_followup_topic` no estado?**
Fecha o loop de adaptação: o avaliador silencioso identifica o gap da resposta, o `question_node` lê o tópico sugerido e o entrevistador "naturalmente" aprofunda ali — criando a ilusão de que ele escutou de verdade.

**Por que Firecrawl no `setup_node`?**
Porque perguntas baseadas em critérios reais do mercado são mais relevantes e mais impressionantes na demo. O Ricardo Motta pergunta sobre o que as empresas estão pedindo de verdade em 2026, não sobre o que estava no currículo de 2019.

**Por que `interruptBefore: ["evaluate"]`?**
O grafo precisa pausar após gerar a pergunta e antes de avaliar — para coletar a resposta do candidato. Com o `PostgresSaver` como checkpointer, o estado é persistido entre as invocações, permitindo que `graph.invoke(null, config)` retome exatamente do ponto de interrupção.

---

*Construído com LangGraph, LangChain, Firecrawl, pgvector e uma quantidade irresponsável de drama.*
