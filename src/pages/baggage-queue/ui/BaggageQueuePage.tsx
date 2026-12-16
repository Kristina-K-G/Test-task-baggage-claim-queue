import { useRef } from 'react'

import type { GetRequests } from '../api/getRequests.ts'
import type { RequestFilter } from '../model/types/baggageRequest.ts'
import { useBaggageQueue } from '../model/useBaggageQueue.ts'

import styles from './BaggageQueuePage.module.css'
import { RequestDetails } from './RequestDetails.tsx'
import { RequestsTable } from './RequestsTable.tsx'

const requestDetailsId = 'request-details'
const filters: readonly RequestFilter[] = ['all', 'new', 'in_progress']
const filterLabels: Record<RequestFilter, string> = {
  all: 'Все',
  new: 'Новые',
  in_progress: 'В работе',
}

export function BaggageQueuePage({ getRequests }: { getRequests: GetRequests }) {
  const { state, selectedRequest, selectFilter, toggleRequest, retry } = useBaggageQueue(getRequests)
  const activeFilterButton = useRef<HTMLButtonElement>(null)

  function retryCurrentFilter() {
    retry()
    activeFilterButton.current?.focus()
  }

  return (
    <main className={styles.page}>
      <h1>Очередь обращений по багажу</h1>

      <div className={styles.filters} role="group" aria-label="Фильтр по статусу">
        {filters.map((filter) => (
          <button
            key={filter}
            ref={state.filter === filter ? activeFilterButton : undefined}
            type="button"
            className={styles.button}
            aria-pressed={state.filter === filter}
            onClick={() => selectFilter(filter)}
          >
            {filterLabels[filter]}
          </button>
        ))}
      </div>

      <div className={styles.layout}>
        <div className={styles.results}>
          {state.status === 'loading' && <p role="status">Загрузка обращений…</p>}
          {state.status === 'error' && (
            <div className={styles.error}>
              <p role="alert">Не удалось загрузить обращения.</p>
              <button
                type="button"
                className={`${styles.button} ${styles.primaryButton}`}
                onClick={retryCurrentFilter}
              >
                Повторить
              </button>
            </div>
          )}
          {state.status === 'success' &&
            (state.requests.length > 0 ? (
              <RequestsTable
                requests={state.requests}
                selectedRequestId={selectedRequest?.id}
                detailsId={requestDetailsId}
                statusLabels={filterLabels}
                onToggleRequest={toggleRequest}
              />
            ) : (
              <p role="status">Обращений нет.</p>
            ))}
        </div>

        <RequestDetails
          id={requestDetailsId}
          request={selectedRequest}
          statusLabels={filterLabels}
        />
      </div>
    </main>
  )
}
