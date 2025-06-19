export async function fetcher<T = any>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== "undefined" ? sessionStorage.getItem("token") : null

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${url}`, {
    ...options,
    headers,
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