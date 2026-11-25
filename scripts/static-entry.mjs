import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { themes } from '../src/themes.js'

const dist = new URL('../dist/', import.meta.url)
const template = await readFile(new URL('index.html', dist), 'utf8')
for (const { id, title } of Object.values(themes)) {
  const entry = new URL(`themes/${id}/`, dist)
  await mkdir(entry, { recursive: true })
  const page = template.replace('<title>山河入卷</title>', `<title>${title} · 山河入卷</title>`)
  await writeFile(new URL('index.html', entry), page)
}
