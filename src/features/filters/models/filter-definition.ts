import { ZodTypeAny } from "zod"

export interface FilterValue<T> {
  value: T
  labelName: string | number
}

export interface FilterComponentProps<T = any> {
  value: T
  onChange: (value: FilterValue<T>) => void
}

export interface FilterDefinition<T = any> {
  key: string
  label: string
  value: T
  labelName?: string
  component: React.ComponentType<FilterComponentProps<T>>
  zodRules?: ZodTypeAny
  cleanValueCondition?: (value: T) => boolean
}
