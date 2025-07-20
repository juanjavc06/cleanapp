// /features/filters/models/filter-definition.ts

import { ZodTypeAny } from "zod"

export interface FilterComponentProps<T = any> {
  value: T
  onChange: (value: T) => void
}

export interface FilterDefinition<T = any> {
  key: string
  label: string
  value: T
  valueLabel?: string
  component: React.ComponentType<FilterComponentProps<T>>
  zodRules?: ZodTypeAny
  cleanValueCondition?: (value: T) => boolean
}
