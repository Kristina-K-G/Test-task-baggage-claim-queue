import type { BaggageRequest, BaggageRequestStatus } from '../model/types/baggageRequest.ts'

import styles from './BaggageQueuePage.module.css'

type RequestsTableProps = {
  requests: readonly BaggageRequest[]
  selectedRequestId: string | undefined
  detailsId: string
  statusLabels: Record<BaggageRequestStatus, string>
  onToggleRequest: (id: string) => void
}

export function RequestsTable({
  requests,
  selectedRequestId,
  detailsId,
  statusLabels,
  onToggleRequest,
}: RequestsTableProps) {
  return (
    <table className={styles.table} aria-label="Обращения">
      <thead>
        <tr>
          <th scope="col">Номер</th>
          <th scope="col">Тема</th>
          <th scope="col">Статус</th>
        </tr>
      </thead>
      <tbody>
        {requests.map(({ id, subject, status }) => (
          <tr key={id}>
            <td>
              <button
                type="button"
                className={styles.request}
                aria-expanded={selectedRequestId === id}
                aria-controls={detailsId}
                onClick={() => onToggleRequest(id)}
              >
                {id}
              </button>
            </td>
            <td>{subject}</td>
            <td>{statusLabels[status]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
