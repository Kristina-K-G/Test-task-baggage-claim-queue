import { useEffect, useState } from 'react'

import type { GetRequests } from '../api/getRequests.ts'

import type { BaggageRequest, RequestFilter } from './types/baggageRequest.ts'

type LoadResult =
  | { status: 'success'; requests: BaggageRequest[] }
  | { status: 'error' }

type QueueState = {
  filter: RequestFilter
  requestId: number
  selectedRequestId: string | null
} & (LoadResult | { status: 'loading' })

function startRequest(current: QueueState, filter: RequestFilter): QueueState {
  return {
    filter,
    requestId: current.requestId + 1,
    selectedRequestId: current.selectedRequestId,
    status: 'loading',
  }
}

export function useBaggageQueue(getRequests: GetRequests) {
  const [state, setState] = useState<QueueState>({
    filter: 'all',
    requestId: 0,
    selectedRequestId: null,
    status: 'loading',
  })
  const { filter, requestId } = state

  useEffect(() => {
    let active = true

    function complete(result: LoadResult) {
      if (!active) return

      setState((current) => {
        if (current.requestId !== requestId) return current

        const { selectedRequestId } = current
        const selectionMissing =
          result.status === 'success' &&
          !result.requests.some((request) => request.id === selectedRequestId)

        return {
          filter,
          requestId,
          selectedRequestId: selectionMissing ? null : selectedRequestId,
          ...result,
        }
      })
    }

    void getRequests(filter).then(
      (requests) => complete({ status: 'success', requests }),
      () => complete({ status: 'error' }),
    )

    return () => {
      active = false
    }
  }, [filter, getRequests, requestId])

  function selectFilter(nextFilter: RequestFilter) {
    setState((current) =>
      current.filter === nextFilter ? current : startRequest(current, nextFilter),
    )
  }

  function retry() {
    setState((current) =>
      current.status === 'error' ? startRequest(current, current.filter) : current,
    )
  }

  function toggleRequest(id: string) {
    setState((current) =>
      current.status === 'success' && current.requests.some((request) => request.id === id)
        ? { ...current, selectedRequestId: current.selectedRequestId === id ? null : id }
        : current,
    )
  }

  const selectedRequest =
    state.status === 'success'
      ? state.requests.find((request) => request.id === state.selectedRequestId)
      : undefined

  return { state, selectedRequest, selectFilter, toggleRequest, retry }
}
