import { cn } from '@/lib/utils';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface BadgeProps {
    variant?: 'default' | 'success' | 'destructive' | 'warning' | 'outline';
    className?: string;
    children: React.ReactNode;
}

export function Badge({ variant = 'default', className, children }: BadgeProps) {
    const variants = {
        default: 'bg-primary/10 text-primary border-primary/20',
        success: 'bg-success/10 text-success border-success/20',
        destructive: 'bg-destructive/10 text-destructive border-destructive/20',
        warning: 'bg-warning/10 text-warning border-warning/20',
        outline: 'bg-transparent border-border text-foreground',
    };

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
                variants[variant],
                className
            )}
        >
            {children}
        </span>
    );
}

interface StatusBadgeProps {
    status: 'passed' | 'failed' | 'pending';
    className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
    const config = {
        passed: {
            variant: 'success' as const,
            icon: CheckCircle,
            label: 'Passed',
        },
        failed: {
            variant: 'destructive' as const,
            icon: XCircle,
            label: 'Failed',
        },
        pending: {
            variant: 'warning' as const,
            icon: AlertCircle,
            label: 'Pending',
        },
    };

    const { variant, icon: Icon, label } = config[status];

    return (
        <Badge variant={variant} className={className}>
            <Icon className="h-3 w-3" />
            {label}
        </Badge>
    );
}
