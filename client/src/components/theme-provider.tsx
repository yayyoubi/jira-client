import { useUserPreferencesStore } from "#/store/user-preferences";
import { useEffect, type ReactNode } from "react";

export function ThemeProvider({ children }: { children: ReactNode }) {
    const theme = useUserPreferencesStore((state) => state.theme)
    useEffect(() => {
        const root = document.documentElement
        root.classList.remove("light", "dark")
        root.classList.add(theme)
    }, [theme])

    return (
        <>
            {children}
        </>
    )
}