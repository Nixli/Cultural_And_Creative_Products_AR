import { copyFile, mkdir } from 'node:fs/promises'

const dist = new URL('../dist/', import.meta.url)
const entry = new URL('themes/qiniandian/', dist)
await mkdir(entry, { recursive: true })
await copyFile(new URL('index.html', dist), new URL('index.html', entry))
