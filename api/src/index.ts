import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { auth } from './auth'
import { projectRoutes } from './project'

const app = new Hono()
app.use(logger())
app.use("*",
  cors({
    origin: "http://localhost:3000",
    credentials: true
  })
)

const projectApp = app.route("/project", projectRoutes)



app.all("/api/auth/*", (c) => auth.handler(c.req.raw))



serve({
  fetch: app.fetch,
  port: 5000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
