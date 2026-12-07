import { screen, waitForElementToBeRemoved } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { renderWithClient } from '@/test/render'
import { ServerGate } from './ServerGate'

let calls = 0
const server = setupServer(
  http.get('http://localhost:8000/api/health/', () => (++calls === 1 ? new HttpResponse(null, { status: 503 }) : HttpResponse.json({ status: 'ok' }))),
)
beforeAll(() => server.listen())
afterAll(() => server.close())

it('keeps the overlay up until the server answers, retrying while it wakes', async () => {
  renderWithClient(<ServerGate />)
  const overlay = screen.getByRole('dialog', { name: /starting saferoute/i })
  await waitForElementToBeRemoved(overlay, { timeout: 6000 })
  expect(calls).toBe(2)
}, 10_000)
