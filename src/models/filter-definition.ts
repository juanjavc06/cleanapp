import { ReactNode } from "react"
import { ZodTypeAny } from "zod"

export interface FilterValue<T> {
  value: T
  label: string | number
}

export interface FilterComponentProps<T = any> {
  value: T
  onChange: (value: T) => void
}

export interface FilterDefinition<T = any> {
  key: string
  label: string
  
  value: T,
  valueLabel: string,

  Component: React.ComponentType<FilterComponentProps<T>>
  zodRules?: ZodTypeAny ,
  
  cleanValueCondition?: (value: T) => boolean
}
