import { readFile, writeFile } from 'node:fs/promises'
import { createCanvas, loadImage } from 'canvas'
import { decode } from '@msgpack/msgpack'
import { OfflineCompiler } from 'mind-ar/src/image-target/offline-compiler.js'

const ids = process.argv.slice(2)
if (!ids.length) ids.push('qiniandian')
for (const id of ids) {
  if (!/^[a-z]+$/.test(id)) throw new Error('Invalid theme ID')
  const directory = new URL(`../public/${id}/`, import.meta.url)
  const source = await loadImage(await readFile(new URL(`${id}-target.png`, directory)))
  const width = 720
  const input = createCanvas(width, Math.round(source.height * width / source.width))
  input.getContext('2d').drawImage(source, 0, 0, input.width, input.height)
  const compiler = new OfflineCompiler()
  let checkpoint = -1
  await compiler.compileImageTargets([input], (progress) => {
    const reached = Math.floor(progress / 25) * 25
    if (reached <= checkpoint) return
    console.log(id, 'MindAR', reached + '%')
    checkpoint = reached
  })
  const data = compiler.exportData()
  const [target] = compiler.importData(data)
  if (decode(data).v !== 2 || !target?.matchingData.length || !target.trackingData.length) {
    throw new Error(`Invalid MindAR image target for ${id}`)
  }
  await writeFile(new URL(`${id}.mind`, directory), data)
  console.log(id, 'verified MindAR v2 target', target.targetImage.width, '×', target.targetImage.height)
}
