"use client";

import { useEffect, useState } from "react";
import { MoonStar, SunMedium } from "lucide-react";

const TRANSITION_CLASS = "theme-transition";

export function AlternarTema() {
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        setIsDark(document.documentElement.classList.contains("dark"));
    }, []);

    function alternarTema() {
        const root = document.documentElement;
        const nextDark = !root.classList.contains("dark");

        root.classList.add(TRANSITION_CLASS);
        root.classList.toggle("dark", nextDark);
        localStorage.setItem("theme", nextDark ? "dark" : "light");
        setIsDark(nextDark);

        window.setTimeout(() => {
            root.classList.remove(TRANSITION_CLASS);
        }, 350);
    }

    return (
        <button
            type="button"
            onClick={alternarTema}
            aria-label={isDark ? "Ativar tema claro" : "Ativar tema escuro"}
            className="
                px-3.5 py-2 rounded-field bg-raised
                border border-line-strong
                text-sm font-medium text-ink
                transition-colors duration-300 ease-in-out
                hover:bg-tint hover:border-tint hover:text-ink-soft"
        >
            {isDark ? <MoonStar className="w-4 h-4" /> : <SunMedium className="w-4 h-4" />}
        </button>
    );
}