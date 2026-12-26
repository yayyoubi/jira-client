import { createAuthClient } from "better-auth/react"
import type { AccessControl } from "better-auth/plugins/access";
import {
    organizationClient,
} from "better-auth/client/plugins";
import { ac, admin, member, owner, viewer } from "./permissions";
export const authClient = createAuthClient({
    baseURL: "http://localhost:5000",
    plugins: [
        organizationClient({

            ac: ac as AccessControl,
            roles: {
                viewer,
                member,
                admin,
                owner,
            },
        })
    ]
})