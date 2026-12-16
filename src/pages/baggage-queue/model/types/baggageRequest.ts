export type BaggageRequestStatus = 'new' | 'in_progress'
export type RequestFilter = 'all' | BaggageRequestStatus

export type BaggageRequest = {
  readonly id: string
  readonly subject: string
  readonly status: BaggageRequestStatus
}
