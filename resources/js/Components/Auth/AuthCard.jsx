import { Children } from 'react';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

export function AuthCard({ children, className }) {
    const { t } = useTranslation();

    return (
        <div className={cn(
            'max-w-[504px] w-full mx-auto rounded-2xl p-0 overflow-hidden shadow-2xl border border-border bg-surface',
            className
        )}>
            <div className="flex items-center justify-between p-6 pb-0 border-b border-border">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                        <svg className="w-5 h-5 text-primary-fg" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                        </svg>
                    </div>
                    <div>
                        <p className="text-lg font-semibold text-text">WorldWave</p>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">{t('app.logoCaption')}</p>
                    </div>
                </div>
            </div>
            <hr className="border-border mx-6" />
            <div className="p-6">{Children.only(children)}</div>
        </div>
    );
}