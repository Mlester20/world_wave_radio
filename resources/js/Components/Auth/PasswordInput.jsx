import { useState, useId, forwardRef } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { AuthField } from './AuthField';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

export const PasswordInput = forwardRef(function PasswordInput({
    label,
    name,
    value,
    onChange,
    onBlur,
    error,
    disabled = false,
    required = false,
    placeholder,
    autoComplete = 'current-password',
    ...props
}, ref) {
    const { t } = useTranslation();
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const type = showPassword ? 'text' : 'password';

    const handleFocus = (e) => {
        setIsFocused(true);
        props.onFocus?.(e);
    };

    const handleBlur = (e) => {
        setIsFocused(false);
        onBlur?.(e);
    };

    const toggleVisibility = () => {
        setShowPassword(prev => !prev);
    };

    return (
        <AuthField
            ref={ref}
            label={label}
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            onBlur={handleBlur}
            onFocus={handleFocus}
            error={error}
            disabled={disabled}
            required={required}
            placeholder={placeholder}
            autoComplete={autoComplete}
            leftIcon={<Lock className="h-5 w-5" aria-hidden="true" />}
            rightIcon={
                <button
                    type="button"
                    onClick={toggleVisibility}
                    onMouseDown={e => e.preventDefault()}
                    className={cn(
                        'p-1.5 rounded-lg transition-colors',
                        'hover:bg-surface-2',
                        isFocused && 'text-text',
                        'text-muted-foreground'
                    )}
                    aria-label={t(showPassword ? 'auth.hidePassword' : 'auth.showPassword')}
                    aria-pressed={showPassword}
                >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
            }
            {...props}
        />
    );
});

PasswordInput.displayName = 'PasswordInput';