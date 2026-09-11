async function readBody(res: Response): Promise<{ text?: string }> {
  const text = await res.text()
  return { text: text || undefined }
}

export async function parseJson<T>(res: Response): Promise<T> {
  const { text } = await readBody(res)
  let body: (T & { error?: string }) | undefined
  try {
    body = text ? (JSON.parse(text) as T & { error?: string }) : undefined
  } catch {
    body = undefined
  }

  if (!res.ok) {
    throw new Error(body?.error ?? `El servidor del panel no respondió correctamente (${res.status}). ¿Está corriendo el backend?`)
  }
  if (!body) {
    throw new Error('El servidor del panel devolvió una respuesta vacía. ¿Está corriendo el backend?')
  }
  return body
}

export async function parseVoid(res: Response): Promise<void> {
  if (res.ok) return
  const { text } = await readBody(res)
  let error: string | undefined
  try {
    error = text ? (JSON.parse(text) as { error?: string }).error : undefined
  } catch {
    error = undefined
  }
  throw new Error(error ?? `El servidor del panel no respondió correctamente (${res.status}).`)
}
