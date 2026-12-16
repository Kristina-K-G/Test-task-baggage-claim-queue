import type { BaggageRequest, BaggageRequestStatus } from '../model/types/baggageRequest.ts'

import styles from './BaggageQueuePage.module.css'

type RequestDetailsProps = {
  id: string
  request: BaggageRequest | undefined
  statusLabels: Record<BaggageRequestStatus, string>
}

export function RequestDetails({ id, request, statusLabels }: RequestDetailsProps) {
  const titleId = `${id}-title`

  return (
    <section
      id={id}
      className={styles.details}
      aria-labelledby={request ? titleId : undefined}
    >
      {request && (
        <>
          <h2 id={titleId}>Детали обращения</h2>
          <dl>
            <dt>Номер</dt>
            <dd>{request.id}</dd>
            <dt>Тема</dt>
            <dd>{request.subject}</dd>
            <dt>Статус</dt>
            <dd>{statusLabels[request.status]}</dd>
          </dl>
        </>
      )}
    </section>
  )
}
