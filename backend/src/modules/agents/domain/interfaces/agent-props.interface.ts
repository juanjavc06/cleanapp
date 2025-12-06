export interface AgentProps {
  _id?: string
  userId: string
  name: string
  active?: boolean
}

export interface AgentUpdateProps {
  name?: string
  active?: boolean
}
