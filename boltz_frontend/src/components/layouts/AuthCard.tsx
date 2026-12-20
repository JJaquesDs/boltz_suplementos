import type { ReactNode } from 'react';

export interface AuthCardProps {
    title: string;
    subtitle?: string;
    children: ReactNode;
}

export function AuthCard({ title, subtitle, children }: AuthCardProps) {
    return (
        <div className="
            neon-border rounded-card
            w-md
            lg:w-lg
        ">
            <div className="rounded-[inherit] bg-surface p-9">
                <div className="mb-4">
                    <h1 className="text-ink text-3xl font-black">
                        {title}
                    </h1>
                    {subtitle && <p className="text-ink-soft text-sm">
                        {subtitle}
                    </p>}
                </div>
                {children}
            </div>
        </div>
    );
}