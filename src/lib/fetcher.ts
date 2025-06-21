export interface FetcherOptions extends Omit<RequestInit, 'body' | 'headers'> {
  body?: Record<string, any> | string
  params?: Record<string, any>
  headers?: HeadersInit
}

export async function fetcher<T = any>(
  url: string,
  options: FetcherOptions = {}
): Promise<T> {
  const token = typeof window !== "undefined" ? sessionStorage.getItem("token") : null


  // Preparar headers
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  // Construir query string
  const query = options.params ? '?' + new URLSearchParams(flattenParams(options.params)).toString() : ''

  // Preparar body
  const body = options.body && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body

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
 