import { authClient } from '#/lib/auth-client'
import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_layout/_authenticated')({
  beforeLoad: async ({location}) => {
    let session 
    try {
      // get the session 
      const {data} = await authClient.getSession()
      session = data

    } catch(error) {
      console.log("error", error)
    }

    if (!session) {
      throw redirect({
        to: "/auth/sign-in",
        search : {
          redirect : location.href
        }
      })
    }

    return {session}
  }
})

