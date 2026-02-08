import { useParams, Link } from 'react-router-dom';
import { useUploadReport } from '@/hooks/use-uploads';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge, StatusBadge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import {
    ArrowLeft,
    FileCheck,
    CheckCircle,
    XCircle,
    AlertTriangle,
    FileSpreadsheet,
    Users,
    Calendar,
    Hash,
} from 'lucide-react';

const RULE_DISPLAY_NAMES: Record<string, { name: string; description: string }> = {
    required_columns: {
        name: 'Required Columns',
        description: 'Validates that all required columns are present in the file',
    },
    police_hold: {
        name: 'Police Hold Items',
        description: 'Detects items that are held by police based on status',
    },
    missing_items: {
        name: 'Missing Items',
        description: 'Detects items marked as missing in the inventory',
    },
    cost_vs_price: {
        name: 'Cost vs Price',
        description: 'Detects items where cost is lower than the shelf price',
    },
};

export function ReportPage() {
    const { id } = useParams<{ id: string }>();
    const { data: report, isLoading, error } = useUploadReport(parseInt(id || '0'));

    if (isLoading) {
        return (
            <div className="space-y-6 animate-fade-in">
                <div className="h-8 w-48 bg-muted rounded animate-pulse" />
                <div className="h-32 bg-muted rounded-lg animate-pulse" />
                <div className="space-y-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }

    if (error || !report) {
        return (
            <div className="text-center py-12">
                <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-destructive" />
                <h2 className="text-xl font-semibold mb-2">Report Not Found</h2>
                <p className="text-muted-foreground mb-4">
                    The validation report you're looking for doesn't exist.
                </p>
                <Link to="/history">
                    <Button variant="outline">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to History
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <Link
                        to="/history"
                        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-2"
                    >
                        <ArrowLeft className="h-4 w-4 mr-1" />
                        Back to History
                    </Link>
                    <h1 className="text-3xl font-bold">Validation Report</h1>
                    <p className="text-muted-foreground mt-1">
                        Detailed validation results for uploaded file
                    </p>
                </div>
                <StatusBadge status={report.status as 'passed' | 'failed' | 'pending'} />
            </div>

            {/* File Info Card */}
            <Card>
                <CardContent className="pt-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        <div className="flex items-start gap-3">
                            <FileSpreadsheet className="h-5 w-5 text-muted-foreground mt-0.5" />
                            <div>
                                <p className="text-sm text-muted-foreground">Filename</p>
                                <p className="font-medium">{report.filename}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <Users className="h-5 w-5 text-muted-foreground mt-0.5" />
                            <div>
                                <p className="text-sm text-muted-foreground">Client</p>
                                <p className="font-medium">{report.client_name}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                            <div>
                                <p className="text-sm text-muted-foreground">Uploaded</p>
                                <p className="font-medium">{formatDate(report.uploaded_at)}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <Hash className="h-5 w-5 text-muted-foreground mt-0.5" />
                            <div>
                                <p className="text-sm text-muted-foreground">Rows</p>
                                <p className="font-medium">
                                    {report.row_count?.toLocaleString() || 'N/A'}
                                </p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Summary Card */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileCheck className="h-5 w-5" />
                        Validation Summary
                    </CardTitle>
                    <CardDescription>
                        {report.passed_rules} of {report.total_rules} validation rules passed
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-full bg-success" />
                            <span className="text-sm">
                                <span className="font-medium">{report.passed_rules}</span> Passed
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-full bg-destructive" />
                            <span className="text-sm">
                                <span className="font-medium">{report.failed_rules}</span> Failed
                            </span>
                        </div>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-4 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                            className="h-full bg-success transition-all"
                            style={{
                                width: `${(report.passed_rules / report.total_rules) * 100}%`,
                            }}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Validation Results */}
            <div className="space-y-4">
                <h2 className="text-xl font-semibold">Validation Details</h2>

                {report.results.map((result) => {
                    const ruleInfo = RULE_DISPLAY_NAMES[result.rule_name] || {
                        name: result.rule_name,
                        description: '',
                    };

                    return (
                        <Card
                            key={result.id}
                            className={`border-l-4 ${result.passed ? 'border-l-success' : 'border-l-destructive'
                                }`}
                        >
                            <CardHeader className="pb-3">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        {result.passed ? (
                                            <CheckCircle className="h-5 w-5 text-success" />
                                        ) : (
                                            <XCircle className="h-5 w-5 text-destructive" />
                                        )}
                                        <div>
                                            <CardTitle className="text-base">{ruleInfo.name}</CardTitle>
                                            <CardDescription>{ruleInfo.description}</CardDescription>
                                        </div>
                                    </div>
                                    <Badge variant={result.passed ? 'success' : 'destructive'}>
                                        {result.passed ? 'Passed' : 'Failed'}
                                    </Badge>
                                </div>
                            </CardHeader>

                            {result.details && (
                                <CardContent className="pt-0">
                                    <div className="bg-muted/50 rounded-lg p-4 text-sm">
                                        {/* Message */}
                                        {result.details.message && (
                                            <p className="mb-3">{result.details.message as string}</p>
                                        )}

                                        {/* Count */}
                                        {result.details.count !== undefined && result.details.count > 0 && (
                                            <p className="text-muted-foreground mb-2">
                                                Found{' '}
                                                <span className="font-medium text-foreground">
                                                    {(result.details.count as number).toLocaleString()}
                                                </span>{' '}
                                                items
                                            </p>
                                        )}

                                        {/* Missing columns */}
                                        {result.details.missing_columns &&
                                            (result.details.missing_columns as string[]).length > 0 && (
                                                <div className="mt-2">
                                                    <p className="font-medium mb-1">Missing columns:</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {(result.details.missing_columns as string[]).map((col) => (
                                                            <Badge key={col} variant="destructive">
                                                                {col}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                        {/* Sample items */}
                                        {result.details.items &&
                                            (result.details.items as unknown[]).length > 0 && (
                                                <div className="mt-3">
                                                    <p className="font-medium mb-2">Sample items:</p>
                                                    <div className="max-h-48 overflow-y-auto space-y-2">
                                                        {(result.details.items as Array<{
                                                            row: number;
                                                            description?: string;
                                                            number?: string;
                                                            status?: string;
                                                            cost?: number;
                                                            price?: number;
                                                        }>)
                                                            .slice(0, 10)
                                                            .map((item, idx) => (
                                                                <div
                                                                    key={idx}
                                                                    className="flex items-center gap-4 p-2 bg-background rounded border text-xs"
                                                                >
                                                                    <span className="text-muted-foreground">
                                                                        Row {item.row}
                                                                    </span>
                                                                    {item.number && (
                                                                        <span className="font-mono">{item.number}</span>
                                                                    )}
                                                                    {item.description && (
                                                                        <span className="truncate max-w-xs">
                                                                            {item.description}
                                                                        </span>
                                                                    )}
                                                                    {item.cost !== undefined && item.price !== undefined && (
                                                                        <span className="text-destructive">
                                                                            Cost: ${item.cost} / Price: ${item.price}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        {(result.details.items as unknown[]).length > 10 && (
                                                            <p className="text-muted-foreground text-xs">
                                                                ... and {(result.details.items as unknown[]).length - 10} more
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                    </div>
                                </CardContent>
                            )}
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
