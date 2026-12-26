import type { ComponentPropsWithoutRef } from "react";

type ButtonSize = "md" | "lg";

export interface EnviarButtonProps
    extends ComponentPropsWithoutRef<'button'> {
    size?: ButtonSize;
    loading?: boolean;
    loadingText?: string;
    text?: string;
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
    md: "h-9 px-4 py-2 text-sm rounded-field",
    lg: "h-10 w-full px-6 text-lg font-semibold rounded-sm",
};

const BASE_CLASSES =
    "group inline-flex items-center justify-center gap-2 cursor-pointer " +
    "transition-colors duration-300 ease-in-out " +
    "hover:bg-glow hover:text-ink " +
    "disabled:cursor-not-allowed disabled:opacity-50";

export function EnviarButton({
                                 size = "md",
                                 type = "button",
                                 loading = false,
                                 loadingText = "Enviando...",
                                 disabled,
                                 children,
                                 text,
                                 className = "",
                                 ...props
                             }: EnviarButtonProps) {
    const composedClassName = [
        BASE_CLASSES,
        SIZE_CLASSES[size],
        className,
    ]
        .filter(Boolean)
        .join(" ");

    const label = children ?? text;

    return (
        <button
            type={type}
            disabled={disabled || loading}
            aria-busy={loading}
            className={composedClassName}
            {...props}
        >
            {loading ? (
                <span>{loadingText}</span>
            ) : (
                <span
                    data-text={typeof label === "string" ? label : undefined}
                    className="inline-flex flex-col items-center justify-center
                transition-transform duration-300 ease-in-out
                group-hover:scale-105 group-hover:font-semibold
                after:invisible after:h-0 after:overflow-hidden
                after:font-semibold after:content-[attr(data-text)] after:select-none"
                >
                {label}
            </span>
            )}
        </button>
    );
}

export default EnviarButton;