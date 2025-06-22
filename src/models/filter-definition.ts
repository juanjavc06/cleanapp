export interface FilterComponentProps<T = any> {
  value: T
  onChange: (value: T) => void
}

export interface FilterDefinition<T = any> {
  key: string
  label: string
  value: T
  Component: React.ComponentType<FilterComponentProps<T>>
  cleanValueCondition?: (value: T) => boolean
}
