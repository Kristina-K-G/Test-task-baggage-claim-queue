import { useState } from 'react'

import { BaggageQueuePage, createGetRequests } from './pages/baggage-queue/index.ts'

function App() {
  const [getRequests] = useState(() => {
    const scenario = new URLSearchParams(window.location.search).get('scenario')
    return createGetRequests(scenario)
  })

  return <BaggageQueuePage getRequests={getRequests} />
}

export default App
