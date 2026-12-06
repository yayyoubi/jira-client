import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { auth } from './auth'
import { projectRoutes } from './project'
import { invitationRoutes } from './invitation'
import type { Session, User } from "better-auth/types"
import { taskRoutes } from './task'
import { columnRoutes } from './column'
import { activityRoutes } from './activity'

export type Variables = {
  userId: string,
  userEmail: string,
  user: User | null,
  session: Session | null

}
const app = new Hono<{
  Variables: Variables
}>()
app.use(logger())
app.use("*",
  cors({
    origin: "http://localhost:3000",
    credentials: true
  })
)
app.all("/api/auth/*", (c) => auth.handler(c.req.raw))


app.use("/*", async (c, next) => {
  if (
    c.req.path.startsWith("/invitation/") && c.req.path !== "/invitation/pending"
  ) {
    return next()
  }
  const session = await auth.api.getSession(
    { headers: c.req.raw.headers }
  )
  if (!session) {
    return c.json({
      error: "Unauthorized"
    }, 401)
  }

  c.set("user", session.user)
  c.set("session", session.session)
  c.set("userEmail", session.user.email)
  c.set("userId", session.user.id)
  await next()
})



const routes = app
  .route("/project", projectRoutes)
  .route("/invitation", invitationRoutes)
  .route("/task", taskRoutes)
  .route("/column", columnRoutes)
  .route("/activity", activityRoutes)


serve({
  fetch: app.fetch,
  port: 5000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})

export type AppType = typeof routes