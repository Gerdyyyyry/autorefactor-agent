import { OpenClawAgent, AgentConfig } from '@openclaw/sdk'

interface PipelineConfig {
  scanner: { patterns: string[]; threshold: number; max_file_size: number }
  planner: { model: string; max_files_per_pr: number; strategy: string; context_window: number }
  refactorer: { model: string; temperature: number; max_retries: number; validate_syntax: boolean }
  reviewer: { model: string; strict_mode: boolean; check_breaking_changes: boolean }
  tester: { coverage_threshold: number; regression_check: boolean; timeout_ms: number }
}

export function createAgentPipeline(config: PipelineConfig) {
  const scanner = new OpenClawAgent({
    name: 'scanner',
    model: 'mimo-v2.5-reasoning',
    systemPrompt: `You are a code quality scanner. Analyze source files for anti-patterns and technical debt.
    Report issues with severity, location, and suggested fix category.`,
    tools: ['read_file', 'search_files', 'terminal'],
  })

  const planner = new OpenClawAgent({
    name: 'planner',
    model: config.planner.model,
    systemPrompt: `You are a refactoring planner. Given a list of code issues, create an ordered
    plan of refactoring tasks that minimizes risk and maximizes impact.
    Group related changes into atomic PRs.`,
    tools: ['read_file', 'search_files'],
    contextWindow: config.planner.context_window,
  })

  const refactorer = new OpenClawAgent({
    name: 'refactorer',
    model: config.refactorer.model,
    systemPrompt: `You are an expert code refactorer. Apply the specified refactoring pattern
    while preserving all existing behavior. Write clean, idiomatic code.`,
    tools: ['read_file', 'write_file', 'patch', 'terminal'],
    temperature: config.refactorer.temperature,
    maxRetries: config.refactorer.max_retries,
  })

  const reviewer = new OpenClawAgent({
    name: 'reviewer',
    model: config.reviewer.model,
    systemPrompt: `You are a senior code reviewer. Check refactored code for correctness,
    performance regressions, and breaking changes. Be thorough but fair.`,
    tools: ['read_file', 'search_files'],
  })

  const tester = new OpenClawAgent({
    name: 'tester',
    model: 'mimo-v2.5',
    systemPrompt: `You are a test engineer. Run test suites, analyze coverage reports,
    and identify regressions introduced by code changes.`,
    tools: ['terminal', 'read_file'],
  })

  return { scanner, planner, refactorer, reviewer, tester, createPullRequest: async (plan: any, scan: any) => {} }
}
