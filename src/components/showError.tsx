import { toast } from "sonner"

export function showError(e: any) {
  return Array.isArray(e?.message)
    ? (
        <ul className="list-disc list-inside space-y-1">
          {e.message.map((m: string, i: number) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      )
    : e?.message || "Error desconocido"
}