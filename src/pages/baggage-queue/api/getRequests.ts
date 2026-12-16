import type { BaggageRequest, RequestFilter } from '../model/types/baggageRequest.ts'

import { baggageRequestsMock } from './baggageRequestsMock.ts'

export type GetRequests = (filter: RequestFilter) => Promise<BaggageRequest[]>

const delayByFilterMs: Record<RequestFilter, number> = {
  all: 100,
  new: 800,
  in_progress: 100,
}

export function createGetRequests(scenario?: string | null): GetRequests {
  let shouldFailNextNewRequest = scenario === 'retry'

  return (filter) => {
    const shouldFail = filter === 'new' && shouldFailNextNewRequest
    if (shouldFail) shouldFailNextNewRequest = false

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (shouldFail) {
          reject(new Error('Не удалось загрузить обращения.'))
          return
        }

        if (filter === 'new' && scenario === 'empty') {
          resolve([])
          return
        }

        resolve(baggageRequestsMock.filter((request) => filter === 'all' || request.status === filter))
      }, delayByFilterMs[filter])
    })
  }
}
