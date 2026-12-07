import { useQuery } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { apiFetch } from '@/api/client'
import { MOCK_ENABLED } from '@/api/mock'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

async function checkHealth({ signal }: { signal: AbortSignal }) {
  const body = await apiFetch<{ status?: string } | null>('/api/health/', {
    signal: AbortSignal.any([signal, AbortSignal.timeout(30_000)]),
  })
  if (body?.status !== 'ok') throw new Error('Server not ready')
  return body
}

/**
 * Blocks the app until the API answers. The hosted API sleeps when idle and the first request wakes it,
 * so asking repeatedly is all it takes to bring it up.
 */
export function ServerGate() {
  const health = useQuery({ queryKey: ['health'], queryFn: checkHealth, enabled: !MOCK_ENABLED, staleTime: Infinity, retry: 40, retryDelay: 3000 })
  const failed = health.isError && !health.isFetching

  return (
    <Dialog open={!MOCK_ENABLED && !health.isSuccess}>
      <DialogContent showCloseButton={false} className="justify-items-center gap-3 p-6 text-center">
        {!failed && <Loader2 className="size-8 animate-spin motion-reduce:animate-none" aria-hidden />}
        <DialogTitle>{failed ? "Can't reach the server" : 'Starting SafeRoute…'}</DialogTitle>
        <DialogDescription>
          {failed ? 'Check your connection and try again.' : 'Waking up the server. This can take about a minute.'}
        </DialogDescription>
        {failed && <Button onClick={() => void health.refetch()}>Try again</Button>}
      </DialogContent>
    </Dialog>
  )
}
