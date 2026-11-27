import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

export async function fetchBuffer(url, signal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error('Unable to load asset: ' + url)
  return response.arrayBuffer()
}

export async function loadModel(theme, signal, buffers, detail = false) {
  const urls = [...new Set([detail && theme.detailModel, theme.model, theme.fallbackModel].filter(Boolean))]
  const loader = new GLTFLoader()
  let failure
  for (const url of urls) {
    try {
      signal.throwIfAborted()
      const data = buffers.get(url) ?? await fetchBuffer(url, signal)
      signal.throwIfAborted()
      const { scene: model } = await loader.parseAsync(data, '')
      if (signal.aborted) {
        disposeModel(model)
        throw signal.reason
      }
      buffers.set(url, data)
      return { model, url }
    } catch (error) {
      if (signal.aborted) throw error
      buffers.delete(url)
      failure = error
    }
  }
  throw failure
}

export function disposeModel(model, environment) {
  const geometries = new Set()
  const materials = new Set()
  const textures = new Set()
  const images = new Set()
  if (environment?.isTexture) textures.add(environment)
  model.traverse((part) => {
    if (part.geometry) geometries.add(part.geometry)
    for (const material of [].concat(part.material ?? [])) materials.add(material)
  })
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value?.isTexture) textures.add(value)
    }
    material.dispose()
  }
  for (const texture of textures) {
    for (const image of [].concat(texture.source.data ?? [])) {
      if (typeof image?.close === 'function') images.add(image)
    }
    texture.dispose()
  }
  for (const image of images) image.close()
  for (const geometry of geometries) geometry.dispose()
}
