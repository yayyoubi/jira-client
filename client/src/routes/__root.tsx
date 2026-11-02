import { Outlet, createRootRoute } from '@tanstack/react-router'


import '../styles.css'
import { ToastProvider } from '#/components/ui/toast'

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <>
      <ToastProvider position='bottom-right'>
        <Outlet />
      </ToastProvider>

    </>
  )
}
