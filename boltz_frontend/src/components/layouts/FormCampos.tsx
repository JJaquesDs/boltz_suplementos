import type { ComponentProps } from 'react';

export interface FormCamposProps extends ComponentProps<'input'> {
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
                aria-describedby={error ? `${id}-erro` : undefined}
                className={`h-8 m-1 px-3 border border-gray-500 rounded-sm
                 hover:bg-tint focus:outline-none focus:ring-2
                 focus:ring-offset-2 focus:ring-indigo-500
                    ${className}`
                }
                {...props}
            />
            {error &&
                <p
                    id={`${id}-erro`}
                    role="alert"
                    className="text-danger text-xs mt-1 space-y-0.5 list-disc pl-4"

                >
                    {error}
                </p>
            }
        </div>
    );
}