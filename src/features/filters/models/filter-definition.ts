// /features/filters/models/filter-definition.ts

import { ZodTypeAny } from "zod"
import { ReactNode } from "react"

export interface FilterComponentProps<T = any> {
  value: T
  onChange: (value: T) => void
}

export interface FilterDefinition<T = any> {
  key: string
  label: string
  value: T
  labelValue?: string
  Component: React.ComponentType<FilterComponentProps<T>>
  zodRules?: ZodTypeAny
  cleanValueCondition?: (value: T) => boolean
}
