import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from "@/components/ui/pagination"
import { cn } from "@/lib/utils"
import type { PaginationMeta } from "@/models/pagination"



interface PaginationLimitSelectorProps {
  value: number
  onChange: (limit: number) => void
  options?: number[]
}

export function PaginationLimitSelector({
  value,
  onChange,
  options = [10, 20, 50, 100],
}: PaginationLimitSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm">Mostrar</span>
      <Select value={value.toString()} onValueChange={(v) => onChange(Number(v))}>
        <SelectTrigger className="w-24 h-8">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt} value={opt.toString()}>
              {opt}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span className="text-sm">por página</span>
    </div>
  )
}




interface PaginatorProps {
  meta: PaginationMeta
  onChangePage: (page: number) => void
  className?: string
}

export function Paginator({ meta, onChangePage, className }: PaginatorProps) {
  const totalPages = meta.pages || Math.ceil((meta.total || 0) / meta.limit)
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

  const showPage = (page: number) =>
    page === 1 || page === totalPages || Math.abs(page - meta.page) <= 1

  return (
      <Pagination
        className={cn("flex justify-center", className)}      
      >
        <PaginationContent>
          <PaginationPrevious
            onClick={() => onChangePage(meta.page - 1)}
            className={meta.page <= 1 ? "pointer-events-none opacity-50" : ""}
          />

          {pages.map((page, i) => {
            if (showPage(page)) {
              return (
                <PaginationItem key={page}>
                  <PaginationLink
                    isActive={meta.page === page}
                    onClick={() => onChangePage(page)}
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              )
            }

            if (
              (page === meta.page - 2 && page > 1) ||
              (page === meta.page + 2 && page < totalPages)
            ) {
              return (
                <PaginationItem key={`ellipsis-${i}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              )
            }

            return null
          })}

          <PaginationNext
            onClick={() => onChangePage(meta.page + 1)}
            className={meta.page >= totalPages ? "pointer-events-none opacity-50" : ""}
          />
        </PaginationContent>
      </Pagination>
    // </div>
  )
}
