"use client";

import { useEffect, useState } from "react";
import { MoonStar  } from 'lucide-react';
import { SunMedium } from 'lucide-react';

export function AlternarTema() {
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        const root = document.documentElement;
        setIsDark(root.classList.contains("dark"));
    }, []);

    function alternarTema() {
        const root = document.documentElement;
        const nextDark = !root.classList.contains("dark");
        root.classList.toggle("dark", nextDark);
        localStorage.setItem("theme", nextDark ? "dark" : "light");
        setIsDark(nextDark);
    }

    return (
        <button
            type="button"
            onClick={alternarTema}
            className="
                rounded-field
                border border-line-strong
                bg-raised px-3.5
                py-2
                text-sm font-medium text-ink transition hover:bg-tint"
        >
            {isDark ? <MoonStar className="w-4 h-4"/> : <SunMedium className="w-4 h-4"/>}
        </button>
    );
}