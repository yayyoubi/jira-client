import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

type Theme = "light" | "dark" 

type UserPreferencesStore = {
    theme: Theme;
    setTheme: (theme: Theme) => void;
};

export const useUserPreferencesStore = create<UserPreferencesStore>()(
    persist(
        (set) => ({
            theme: "dark",
            setTheme: (theme) => set({ theme }),
        }),
        {
            name: "user-preferences",
            storage: createJSONStorage(() => localStorage),
        }
    )
);