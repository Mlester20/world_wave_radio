import { cn } from '@/lib/utils';

export default function ProfileCard({ icon: Icon, title, description, className, children }) {
    return (
        <section className={cn('flex flex-col rounded-2xl border border-border bg-card p-5', className)}>
            <header className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                    <h2 className="text-base font-semibold leading-5 text-text">{title}</h2>
                    <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{description}</p>
                </div>
            </header>
            {children}
        </section>
    );
}
