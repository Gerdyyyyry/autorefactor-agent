import { Command } from 'commander'
import { autorefactor } from './index'

const program = new Command()

program
  .name('autorefactor')
  .description('AI-powered autonomous code refactoring agent')
  .version('1.2.0')

program
  .command('scan')
  .option('--repo <path>', 'Target repository path', '.')
  .option('--output <path>', 'Output directory', './reports')
  .action(async (opts) => {
    await autorefactor({ repo: opts.repo, output: opts.output })
  })

program
  .command('plan')
  .option('--report <path>', 'Scan report path')
  .action(async (opts) => {
    console.log('[cli] Planning from report:', opts.report)
  })

program
  .command('run')
  .option('--plan <path>', 'Plan file path')
  .option('--create-pr', 'Create GitHub PR', false)
  .action(async (opts) => {
    await autorefactor({ repo: '.', output: './reports', createPr: opts.createPr })
  })

program.parse()
