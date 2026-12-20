import type { ComponentPropsWithoutRef } from 'react';

export interface FormCamposProps extends ComponentPropsWithoutRef<'input'> {
    id: string;
    label: string;
    error?: string;
}

export function FormCampos({
                              id,
                              label,
                              error,
                              className = '',
                              ...props
                          }: FormCamposProps) {
    return (
        <div className="flex flex-col">
            <label htmlFor={id}>{label}</label>
            <input
                id={id}
                aria-invalid={!!error}
                className={`border border-gray-500 rounded-sm h-8 m-1 px-3 ${className}`}
                {...props}
            />
            {error && <p role="alert">{error}</p>}
        </div>
    );
}