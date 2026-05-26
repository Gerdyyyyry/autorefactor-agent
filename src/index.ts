import { OpenClawAgent } from '@openclaw/sdk'
import { createAgentPipeline } from './pipeline'
import { loadConfig } from './config'

export async function autorefactor(options: {
  repo: string
  output: string
  createPr?: boolean
}) {
  const config = await loadConfig()
  const pipeline = createAgentPipeline(config)

  console.log('[autorefactor] Starting scan...')
  const scanResult = await pipeline.scanner.run({
    targetDir: options.repo,
    patterns: config.scanner.patterns,
    threshold: config.scanner.threshold,
  })

  console.log(`[autorefactor] Found ${scanResult.issues.length} issues`)

  const plan = await pipeline.planner.run({
    issues: scanResult.issues,
    maxFilesPerPr: config.planner.max_files_per_pr,
    strategy: config.planner.strategy,
  })

  console.log(`[autorefactor] Generated ${plan.tasks.length} refactoring tasks`)

  for (const task of plan.tasks) {
    const result = await pipeline.refactorer.run(task)

    if (result.success) {
      const testResult = await pipeline.tester.run({
        changedFiles: result.changedFiles,
        coverageThreshold: config.tester.coverage_threshold,
      })

      if (!testResult.passed) {
        console.log(`[autorefactor] Tests failed, attempting self-heal...`)
        const fixed = await pipeline.refactorer.selfHeal(result, testResult)
        if (!fixed.success) {
          console.log(`[autorefactor] Self-heal failed for task: ${task.id}`)
          continue
        }
      }

      await pipeline.reviewer.run(result)
    }
  }

  if (options.createPr) {
    await pipeline.createPullRequest(plan, scanResult)
  }

  return { scan: scanResult, plan }
}
