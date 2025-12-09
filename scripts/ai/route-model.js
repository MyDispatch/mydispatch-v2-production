#!/usr/bin/env node

/**
 * NeXifyAI - Intelligent Model Router
 * Routes tasks to optimal AI models based on task type, priority, and constraints
 */

import { program } from "commander"

interface RouteInput {
  task: string
  files?: string[]
  priority: "high" | "medium" | "low"
  budget?: number // in cents
}

interface ModelOption {
  id: string
  provider: "huggingface" | "anthropic"
  latency_ms: number
  cost_per_1k_tokens: number
  accuracy: number
  tasks: string[]
}

// Model registry with specifications
const MODELS: Record<string, ModelOption> = {
  "deepseek-coder-7b": {
    id: "deepseek-coder-7b",
    provider: "huggingface",
    latency_ms: 350,
    cost_per_1k_tokens: 0.0001,
    accuracy: 95,
    tasks: ["analyze", "review", "audit"],
  },
  "mistral-7b-instruct": {
    id: "mistral-7b-instruct",
    provider: "huggingface",
    latency_ms: 400,
    cost_per_1k_tokens: 0.00015,
    accuracy: 93,
    tasks: ["generate", "create", "implement"],
  },
  "claude-3-haiku": {
    id: "claude-3-haiku",
    provider: "anthropic",
    latency_ms: 200,
    cost_per_1k_tokens: 0.00025,
    accuracy: 98,
    tasks: ["security", "audit", "review"],
  },
  "microsoft/phi-2": {
    id: "microsoft/phi-2",
    provider: "huggingface",
    latency_ms: 300,
    cost_per_1k_tokens: 0.00008,
    accuracy: 92,
    tasks: ["document", "explain", "comment"],
  },
  "codellama-13b": {
    id: "codellama-13b",
    provider: "huggingface",
    latency_ms: 600,
    cost_per_1k_tokens: 0.00015,
    accuracy: 90,
    tasks: ["test", "coverage", "debug"],
  },
  "qwen-7b": {
    id: "qwen-7b",
    provider: "huggingface",
    latency_ms: 280,
    cost_per_1k_tokens: 0.0001,
    accuracy: 91,
    tasks: ["analyze", "optimize", "profile"],
  },
}

interface RoutingDecision {
  model: string
  provider: string
  latency_ms: number
  cost_per_1k_tokens: number
  accuracy: number
  score: number
  reasoning: string
}

class ModelRouter {
  route(input: RouteInput): RoutingDecision {
    // 1. Infer task type
    const taskType = this.inferTaskType(input.task)
    console.log(`📌 Task Type: ${taskType}`)

    // 2. Filter models that support this task
    const candidates = Object.values(MODELS).filter((m) =>
      m.tasks.includes(taskType)
    )

    if (candidates.length === 0) {
      console.warn(`⚠️  No specific model for "${taskType}", using default analyzer`)
      candidates.push(MODELS["deepseek-coder-7b"])
    }

    console.log(`🔍 Candidates: ${candidates.map((m) => m.id).join(", ")}`)

    // 3. Score models
    const scored = candidates.map((model) => ({
      model,
      score: this.scoreModel(model, input),
    }))

    // 4. Select best
    const best = scored.sort((a, b) => b.score - a.score)[0]
    const decision = this.createDecision(best.model, best.score, input)

    return decision
  }

  private inferTaskType(task: string): string {
    const keywords = {
      analyze: ["analyze", "audit", "check", "validate", "review", "scan"],
      generate: ["generate", "create", "implement", "write", "add", "build"],
      refactor: ["refactor", "improve", "optimize", "clean", "simplify"],
      test: ["test", "cover", "unit", "integration", "e2e"],
      document: ["doc", "document", "explain", "comment", "guide"],
      security: [
        "security",
        "audit",
        "vulnerability",
        "exploit",
        "threat",
        "attack",
      ],
    }

    for (const [type, kws] of Object.entries(keywords)) {
      const taskLower = task.toLowerCase()
      if (kws.some((kw) => taskLower.includes(kw))) {
        return type
      }
    }

    return "analyze" // default
  }

  private scoreModel(model: ModelOption, input: RouteInput): number {
    let score = model.accuracy // Base score = accuracy %

    // Priority adjustment
    if (input.priority === "high") {
      // Speed is important - reduce latency penalty
      score += 100 / (model.latency_ms / 100)
    } else if (input.priority === "medium") {
      score += 50 / (model.latency_ms / 100)
    } else {
      // Low priority - cost is important
      score += (1 - model.cost_per_1k_tokens * 1000) * 20
    }

    // Budget constraint
    if (input.budget) {
      const estimatedCost = (input.budget / 1000) * model.cost_per_1k_tokens * 100
      if (estimatedCost > input.budget) {
        score -= 50 // Penalize if over budget
      }
    }

    return score
  }

  private createDecision(
    model: ModelOption,
    score: number,
    input: RouteInput
  ): RoutingDecision {
    return {
      model: model.id,
      provider: model.provider,
      latency_ms: model.latency_ms,
      cost_per_1k_tokens: model.cost_per_1k_tokens,
      accuracy: model.accuracy,
      score: Math.round(score),
      reasoning: this.generateReasoning(model, input),
    }
  }

  private generateReasoning(model: ModelOption, input: RouteInput): string {
    let reasoning = `Selected for ${input.priority} priority task.\n`
    reasoning += `• Accuracy: ${model.accuracy}%\n`
    reasoning += `• Latency: ${model.latency_ms}ms\n`
    reasoning += `• Cost: $${model.cost_per_1k_tokens} per 1k tokens\n`
    reasoning += `• Supports: ${model.tasks.join(", ")}`
    return reasoning
  }
}

// CLI
program
  .name("nexifyai-router")
  .description("NeXifyAI Model Router - Routes tasks to optimal AI models")

program
  .option("--task <task>", "Task description", "analyze code")
  .option("--files <files>", "Files to process (comma-separated)")
  .option("--priority <priority>", "Priority level", "medium")
  .option("--budget <budget>", "Budget in cents", "0")
  .parse()

const options = program.opts()

const router = new ModelRouter()
const decision = router.route({
  task: options.task,
  files: options.files?.split(","),
  priority: options.priority as "high" | "medium" | "low",
  budget: parseInt(options.budget),
})

console.log(`\n✅ Routing Decision:
┌─────────────────────────────────────────┐
│ Model: ${decision.model}
│ Provider: ${decision.provider}
│ Score: ${decision.score}/100
│ Latency: ${decision.latency_ms}ms
│ Cost: $${decision.cost_per_1k_tokens}/1k tokens
│ Accuracy: ${decision.accuracy}%
└─────────────────────────────────────────┘

📝 Reasoning:
${decision.reasoning}
`)

// Output for GitHub Actions
console.log(`\n::set-output name=model::${decision.model}`)
console.log(`::set-output name=provider::${decision.provider}`)
console.log(`::set-output name=score::${decision.score}`)
