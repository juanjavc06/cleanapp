export interface FetcherOptions extends Omit<RequestInit, 'body' | 'headers'> {
  body?: BodyInit | Record<string, any>
  params?: Record<string, any>
  headers?: HeadersInit
}

export async function fetcher<T = any>(
  url: string,
  options: FetcherOptions = {}
): Promise<T> {
  const token = typeof window !== "undefined" ? sessionStorage.getItem("token") : null


  // Preparar headers
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData
  const isPlainObject = typeof options.body === 'object' && !(options.body instanceof FormData)


  const headers: HeadersInit = {
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
  ...options.headers, // primero el usuario

  // Si NO es FormData, pon Content-Type. Si es FormData, no toques nada.
  ...(!isFormData && !options.headers?.['Content-Type']
    ? { 'Content-Type': 'application/json' }
    : {}),
}

  
  // Preparar body
  const body: BodyInit | undefined =
    isFormData
      ? options.body as FormData
      : isPlainObject
        ? JSON.stringify(options.body)
        : options.body as BodyInit | undefined

  // Construir query string
  const query = options.params ? '?' + new URLSearchParams(flattenParams(options.params)).toString() : ''

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${url}${query}`, {
    ...options,
    headers,
    body,
    credentials: "include",
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.message || "Error en la solicitud")
  }

  if (typeof window !== "undefined" && data.token) {
    sessionStorage.setItem("token", data.token)
  }

  return data
}


export function flattenParams(obj: Record<string, any>, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {}

  for (const key in obj) {
    const val = obj[key]
    const fullKey = prefix ? `${prefix}[${key}]` : key

    if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
      Object.assign(result, flattenParams(val, fullKey))
    } else if (Array.isArray(val)) {
      result[fullKey] = val.join(',') // o múltiples valores si tu backend los soporta
    } else if (val !== undefined && val !== null) {
      result[fullKey] = String(val)
    }
  }

  return result
}
