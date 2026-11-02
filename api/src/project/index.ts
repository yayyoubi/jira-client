import { Hono } from "hono";

export const projectRoutes = new Hono()
    .get(
        "/",
        (c) => {
            return c.json("hello from projects", 200)
        }
    )