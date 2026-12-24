import type { ComponentPropsWithoutRef } from "react";

type SecondaryButtonProps = ComponentPropsWithoutRef<"button"> & {
    text: string;
};

const SecondaryButton = ({
        text,
        type = "button",
        className = "",
        ...props
    }: SecondaryButtonProps
) => {
    return (
        <button
            type={type}
            className={`group cursor-pointer rounded-field border border-line-strong
            px-4 py-2 transition-colors duration-300 ease-in-out
            hover:border-raised hover:bg-line-strong hover:text-link
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link
            disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
            {...props}
        >
            <span
                data-text={text}
                className="inline-flex flex-col items-center justify-center
                transition-transform duration-300 ease-in-out
                group-hover:scale-105 group-hover:font-semibold
                after:invisible after:h-0 after:overflow-hidden
                after:font-semibold after:content-[attr(data-text)] after:select-none"
            >
                {text}
            </span>
        </button>
    );
};

export default SecondaryButton;