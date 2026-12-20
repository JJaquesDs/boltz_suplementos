import type { ComponentPropsWithoutRef } from 'react';

export interface EnviarButtonProps
    extends Omit<ComponentPropsWithoutRef<'button'>, 'type'> {
    loading?: boolean;
    loadingText?: string;
}

export function EnviarButton({
                                 loading = false,
                                 loadingText = 'Enviando...',
                                 disabled,
                                 children,
                                 className = '',
                                 ...props
                             }: EnviarButtonProps) {
    return (
        <button
            type="submit"
            disabled={disabled || loading}
            aria-busy={loading}
            className={className}
            {...props}
        >
            {loading ? loadingText : children}
        </button>
    );
}

export default EnviarButton;