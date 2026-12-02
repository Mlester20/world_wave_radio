import { useId, forwardRef } from 'react';
import { Label } from '@/Components/ui/label';
import { Input } from '@/Components/ui/input';
import { cn } from '@/lib/utils';

export const AuthField = forwardRef(function AuthField(
    {
        label,
        type = 'text',
        name,
        value,
        onChange,
        onBlur,
        onFocus,
        error,
        disabled = false,
        required = false,
        placeholder,
        leftIcon,
        rightIcon,
        autoComplete,
        inputMode,
        ...props
    },
    ref
) {
    const generatedId = useId();
    const id = props.id || generatedId;

    return (
        <div className="w-full">
            <Label htmlFor={id} className="mb-[11px] block text-xs font-medium leading-4 text-text">
                {label}
            </Label>
            <div className="relative">
                {leftIcon && (
                    <div className="pointer-events-none absolute left-[13px] top-1/2 -translate-y-1/2 text-muted-foreground">
                        {leftIcon}
                    </div>
                )}
                <Input
                    ref={ref}
                    id={id}
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    onFocus={onFocus}
                    disabled={disabled}
                    required={required}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    inputMode={inputMode}
                    className={cn(
                        'h-12 rounded-lg border-border bg-background text-[13px] dark:bg-background text-text placeholder:text-muted-foreground/70 md:text-[13px]',
                        'focus:border-primary/60 focus-visible:ring-0 focus-visible:ring-offset-0',
                        leftIcon && 'pl-[45px]',
                        rightIcon && 'pr-12',
                        error && 'border-danger focus:border-danger'
                    )}
                    aria-invalid={error ? 'true' : 'false'}
                    aria-describedby={error ? `${id}-error` : undefined}
                    {...props}
                />
                {rightIcon && (
                    <div className="absolute right-[11px] top-1/2 flex -translate-y-1/2 text-muted-foreground">
                        {rightIcon}
                    </div>
                )}
            </div>
            {error && (
                <p id={`${id}-error`} className="mt-1.5 text-sm text-danger" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
});

AuthField.displayName = 'AuthField';
