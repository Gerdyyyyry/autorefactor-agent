import { readFile } from 'node:fs/promises'
import { parse } from 'yaml'

export async function loadConfig(path = 'autorefactor.config.yaml') {
  const raw = await readFile(path, 'utf-8')
  return parse(raw)
}
