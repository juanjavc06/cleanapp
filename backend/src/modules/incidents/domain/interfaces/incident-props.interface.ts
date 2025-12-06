export type IncidentType = 'delay' | 'quality' | 'no_show' | 'other'
export type IncidentStatus = 'open' | 'in_review' | 'resolved' | 'closed'

export interface IncidentProps {
  _id?: string
  orderId: string
  reporterUserId: string
  type: IncidentType
  description: string
  status?: IncidentStatus
  resolutionNotes?: string
}

export interface IncidentUpdateProps {
  type?: IncidentType
  description?: string
  status?: IncidentStatus
  resolutionNotes?: string
}
