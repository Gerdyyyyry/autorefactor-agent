# AutoRefactor Agent

An AI-powered autonomous code refactoring agent built with OpenClaw framework. It scans legacy codebases for technical debt, generates refactoring PRs following modern architecture patterns, and validates changes through automated test suites.

## Features

- **Autonomous Code Analysis** — Scans repositories for anti-patterns, code smells, and architectural violations
- **Multi-Agent Pipeline** — Orchestrates specialized agents (scanner, planner, refactorer, reviewer, tester) in a coordinated workflow
- **Long-Chain Reasoning** — Uses chain-of-thought prompting for complex refactoring decisions across multiple files
- **Self-Healing** — Automatically fixes test failures introduced by refactoring through iterative correction loops
- **CI/CD Integration** — Creates PRs with detailed changelogs, runs test suites, and reports coverage deltas

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌───────────────┐
│  Scanner    │────▶│   Planner    │────▶│  Refactorer   │
│  Agent      │     │   Agent      │     │   Agent       │
└─────────────┘     └──────────────┘     └───────────────┘
                                                │
                    ┌──────────────┐     ┌──────▼────────┐
                    │   Reviewer   │◀────│    Tester     │
                    │   Agent      │     │    Agent      │
                    └──────────────┘     └───────────────┘
```

## Tech Stack

- **Framework**: OpenClaw v3 + Hermes Agent
- **Models**: Claude Sonnet 4 (planning), MiMo V2.5 (code generation), DeepSeek V3 (review)
- **Runtime**: Node.js 20+ / TypeScript
- **Testing**: Vitest + Istanbul coverage
- **CI**: GitHub Actions

## Usage

```bash
# Install dependencies
npm install

# Configure API keys
cp .env.example .env
# Edit .env with your API keys

# Run against a target repository
npx autorefactor scan --repo ./target-project --output ./reports

# Generate refactoring plan
npx autorefactor plan --report ./reports/scan-latest.json

# Execute refactoring (creates PR)
npx autorefactor run --plan ./reports/plan-latest.json --create-pr
```

## Configuration

```yaml
# autorefactor.config.yaml
scanner:
  patterns:
    - god-class
    - long-method
    - feature-envy
    - dead-code
    - circular-dependency
  threshold: 0.7

planner:
  model: claude-sonnet-4
  max_files_per_pr: 15
  strategy: incremental

refactorer:
  model: mimo-v2.5-reasoning
  temperature: 0.2
  max_retries: 3

reviewer:
  model: deepseek-v3
  strict_mode: true

tester:
  coverage_threshold: 85
  regression_check: true
```

## Performance

| Metric | Value |
|--------|-------|
| Avg scan time (10k LOC) | 45s |
| Refactoring success rate | 87% |
| Test pass rate post-refactor | 94% |
| Token consumption per run | ~2.5M tokens |
| Daily usage (20-person team) | ~50M tokens |

## Token Usage

This project consumes approximately **5M tokens/day** across all agents during active development cycles. We primarily use Claude Sonnet 4 for planning and MiMo V2.5 for code generation tasks.

## License

MIT

