import { Outlet, createRootRoute } from '@tanstack/react-router'
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'

import '../styles.css'
import { ToastProvider } from '#/components/ui/toast'

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  const queryClient = new QueryClient()
  return (
    <>
      <QueryClientProvider client={queryClient}>
        <ToastProvider position='bottom-right'>
          <Outlet />
        </ToastProvider>

      </QueryClientProvider>

    </>
  )
}
