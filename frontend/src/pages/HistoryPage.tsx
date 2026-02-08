import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useUploads } from '@/hooks/use-uploads';
import { useClients } from '@/hooks/use-clients';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatDate } from '@/lib/utils';
import { FileCheck, ChevronLeft, ChevronRight, Filter } from 'lucide-react';

export function HistoryPage() {
    const [page, setPage] = useState(1);
    const [clientFilter, setClientFilter] = useState<string>('all');
    const pageSize = 10;

    const { data: clients } = useClients();
    const { data: uploadsData, isLoading } = useUploads({
        clientId: clientFilter === 'all' ? undefined : parseInt(clientFilter),
        page,
        pageSize,
    });

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Upload History</h1>
                    <p className="text-muted-foreground mt-1">
                        Browse all uploaded inventory files
                    </p>
                </div>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                        <Filter className="h-4 w-4 text-muted-foreground" />
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">Client:</span>
                            <Select value={clientFilter} onValueChange={(v) => { setClientFilter(v); setPage(1); }}>
                                <SelectTrigger className="w-48">
                                    <SelectValue placeholder="All clients" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All clients</SelectItem>
                                    {clients?.map((client) => (
                                        <SelectItem key={client.id} value={String(client.id)}>
                                            {client.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        {clientFilter !== 'all' && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => { setClientFilter('all'); setPage(1); }}
                            >
                                Clear filter
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Uploads List */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <span>Uploads</span>
                        {uploadsData && (
                            <span className="text-sm font-normal text-muted-foreground">
                                {uploadsData.total} total uploads
                            </span>
                        )}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="space-y-3">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
                            ))}
                        </div>
                    ) : uploadsData?.items.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            <FileCheck className="h-12 w-12 mx-auto mb-3 opacity-50" />
                            <p>No uploads found</p>
                            {clientFilter !== 'all' && (
                                <p className="text-sm">Try clearing the filter</p>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-left py-3 px-4 font-medium">Filename</th>
                                            <th className="text-left py-3 px-4 font-medium">Client</th>
                                            <th className="text-left py-3 px-4 font-medium">Status</th>
                                            <th className="text-left py-3 px-4 font-medium">Rows</th>
                                            <th className="text-left py-3 px-4 font-medium">Uploaded</th>
                                            <th className="text-left py-3 px-4 font-medium">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {uploadsData?.items.map((upload) => (
                                            <tr
                                                key={upload.id}
                                                className="border-b hover:bg-muted/50 transition-colors"
                                            >
                                                <td className="py-3 px-4">
                                                    <div className="flex items-center gap-2">
                                                        <FileCheck className="h-4 w-4 text-muted-foreground" />
                                                        <span className="font-medium">{upload.filename}</span>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4 text-muted-foreground">
                                                    {upload.client_name}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <StatusBadge status={upload.status} />
                                                </td>
                                                <td className="py-3 px-4 text-muted-foreground">
                                                    {upload.row_count?.toLocaleString() || '-'}
                                                </td>
                                                <td className="py-3 px-4 text-muted-foreground text-sm">
                                                    {formatDate(upload.uploaded_at)}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <Link to={`/report/${upload.id}`}>
                                                        <Button variant="outline" size="sm">
                                                            View Report
                                                        </Button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {uploadsData && uploadsData.total_pages > 1 && (
                                <div className="flex items-center justify-between pt-4 border-t mt-4">
                                    <p className="text-sm text-muted-foreground">
                                        Page {page} of {uploadsData.total_pages}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                                            disabled={page === 1}
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                            Previous
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setPage((p) => Math.min(uploadsData.total_pages, p + 1))}
                                            disabled={page === uploadsData.total_pages}
                                        >
                                            Next
                                            <ChevronRight className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
