import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { StrictMode } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { createGetRequests } from '../api/getRequests.ts'

import { BaggageQueuePage } from './BaggageQueuePage.tsx'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

async function advanceTime(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

function visibleRequestIds() {
  const table = screen.getByRole('table', { name: 'Обращения' })
  return within(table).getAllByRole('button').map((button) => button.textContent)
}

it.each([
  { outcome: 'succeeds', scenario: undefined },
  { outcome: 'fails', scenario: 'retry' },
])('keeps the latest filter results when an earlier request $outcome later', async ({ scenario }) => {
  render(
    <StrictMode>
      <BaggageQueuePage getRequests={createGetRequests(scenario)} />
    </StrictMode>,
  )

  expect(screen.getByRole('button', { name: 'Все' }).getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByRole('status').textContent).toBe('Загрузка обращений…')

  await advanceTime(100)
  expect(visibleRequestIds()).toEqual([
    'BAG-101', 'BAG-102', 'BAG-103', 'BAG-104', 'BAG-105', 'BAG-106', 'BAG-107', 'BAG-108', 'BAG-109',
    'BAG-110', 'BAG-111', 'BAG-112', 'BAG-113',
  ])

  fireEvent.click(screen.getByRole('button', { name: 'Новые' }))
  expect(screen.queryByRole('table')).toBeNull()
  expect(screen.getByRole('status').textContent).toBe('Загрузка обращений…')
  await advanceTime(50)

  const inProgressFilter = screen.getByRole('button', { name: 'В работе' })
  expect(inProgressFilter.hasAttribute('disabled')).toBe(false)
  fireEvent.click(inProgressFilter)

  await advanceTime(100)
  expect(visibleRequestIds()).toEqual(['BAG-102', 'BAG-103'])
  expect(screen.queryByRole('status')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: /BAG-102/ }))

  await advanceTime(650)
  expect(visibleRequestIds()).toEqual(['BAG-102', 'BAG-103'])
  expect(inProgressFilter.getAttribute('aria-pressed')).toBe('true')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(screen.queryByRole('status')).toBeNull()
  const details = screen.getByRole('region', { name: 'Детали обращения' })
  expect(within(details).getByText('BAG-102')).toBeTruthy()
})

it('keeps the selection only if the next successful list contains it', async () => {
  render(<BaggageQueuePage getRequests={createGetRequests()} />)

  const details = { name: 'Детали обращения' }
  await advanceTime(100)
  expect(screen.queryByRole('region', details)).toBeNull()
  expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
    'Номер',
    'Тема',
    'Статус',
  ])

  fireEvent.click(screen.getByRole('button', { name: /BAG-102/ }))
  const selectedDetails = within(screen.getByRole('region', details))
  expect(selectedDetails.getByText('BAG-102')).toBeTruthy()
  expect(selectedDetails.getByText('Уточнить адрес доставки найденного багажа')).toBeTruthy()
  expect(selectedDetails.getByText('В работе')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'В работе' }))
  expect(screen.queryByRole('region', details)).toBeNull()
  await advanceTime(100)
  expect(within(screen.getByRole('region', details)).getByText('BAG-102')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Новые' }))
  await advanceTime(800)
  expect(screen.queryByRole('region', details)).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Все' }))
  await advanceTime(100)
  expect(screen.getByRole('button', { name: 'BAG-102' }).getAttribute('aria-expanded')).toBe('false')
  expect(screen.queryByRole('region', details)).toBeNull()
})

it('closes the details when the same request is clicked again', async () => {
  render(<BaggageQueuePage getRequests={createGetRequests()} />)
  await advanceTime(100)

  const request = screen.getByRole('button', { name: 'BAG-101' })
  const details = { name: 'Детали обращения' }

  fireEvent.click(request)
  expect(request.getAttribute('aria-expanded')).toBe('true')
  expect(within(screen.getByRole('region', details)).getByText('BAG-101')).toBeTruthy()

  fireEvent.click(request)
  expect(request.getAttribute('aria-expanded')).toBe('false')
  expect(screen.queryByRole('region', details)).toBeNull()
})

it('retries the failed filter and shows its results', async () => {
  render(<BaggageQueuePage getRequests={createGetRequests('retry')} />)
  await advanceTime(100)

  const details = { name: 'Детали обращения' }
  fireEvent.click(screen.getByRole('button', { name: /BAG-101/ }))
  const newFilter = screen.getByRole('button', { name: 'Новые' })
  fireEvent.click(newFilter)
  await advanceTime(800)

  expect(screen.getByRole('alert').textContent).toBe('Не удалось загрузить обращения.')
  expect(screen.queryByRole('table')).toBeNull()
  expect(screen.queryByRole('region', details)).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Повторить' }))
  expect(document.activeElement).toBe(newFilter)
  expect(screen.getByRole('status').textContent).toBe('Загрузка обращений…')
  expect(screen.queryByRole('alert')).toBeNull()

  await advanceTime(800)
  expect(visibleRequestIds()).toEqual([
    'BAG-101', 'BAG-104', 'BAG-105', 'BAG-106', 'BAG-107', 'BAG-108', 'BAG-109',
    'BAG-110', 'BAG-111', 'BAG-112', 'BAG-113',
  ])
  expect(newFilter.getAttribute('aria-pressed')).toBe('true')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(within(screen.getByRole('region', details)).getByText('BAG-101')).toBeTruthy()
})

it('shows an empty result without an error', async () => {
  render(<BaggageQueuePage getRequests={createGetRequests('empty')} />)
  await advanceTime(100)

  fireEvent.click(screen.getByRole('button', { name: 'Новые' }))
  await advanceTime(800)

  expect(screen.getByRole('status').textContent).toBe('Обращений нет.')
  expect(screen.queryByRole('table')).toBeNull()
  expect(screen.queryByRole('alert')).toBeNull()
})
