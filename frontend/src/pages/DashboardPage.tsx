import { Link } from 'react-router-dom';
import { useUploads } from '@/hooks/use-uploads';
import { useClients } from '@/hooks/use-clients';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import { formatRelativeTime } from '@/lib/utils';
import {
    Upload,
    Users,
    FileCheck,
    AlertTriangle,
    CheckCircle,
    Clock,
    ArrowRight,
} from 'lucide-react';

export function DashboardPage() {
    const { data: uploadsData, isLoading: uploadsLoading } = useUploads({ pageSize: 5 });
    const { data: clients, isLoading: clientsLoading } = useClients();

    const stats = {
        totalUploads: uploadsData?.total || 0,
        totalClients: clients?.length || 0,
        passedUploads: uploadsData?.items.filter((u) => u.status === 'passed').length || 0,
        failedUploads: uploadsData?.items.filter((u) => u.status === 'failed').length || 0,
    };

    const isLoading = uploadsLoading || clientsLoading;

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Dashboard</h1>
                    <p className="text-muted-foreground mt-1">
                        Overview of your inventory verification activity
                    </p>
                </div>
                <Link to="/upload">
                    <Button className="gap-2">
                        <Upload className="h-4 w-4" />
                        Upload File
                    </Button>
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-primary/10 rounded-lg">
                                <FileCheck className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Total Uploads</p>
                                <p className="text-2xl font-bold">
                                    {isLoading ? '...' : stats.totalUploads}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-blue-500/10 rounded-lg">
                                <Users className="h-6 w-6 text-blue-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Clients</p>
                                <p className="text-2xl font-bold">
                                    {isLoading ? '...' : stats.totalClients}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-success/10 rounded-lg">
                                <CheckCircle className="h-6 w-6 text-success" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Passed</p>
                                <p className="text-2xl font-bold">
                                    {isLoading ? '...' : stats.passedUploads}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-destructive/10 rounded-lg">
                                <AlertTriangle className="h-6 w-6 text-destructive" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Failed</p>
                                <p className="text-2xl font-bold">
                                    {isLoading ? '...' : stats.failedUploads}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Uploads */}
            <Card>
                <CardHeader className="flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        Recent Uploads
                    </CardTitle>
                    <Link to="/history">
                        <Button variant="ghost" size="sm" className="gap-1">
                            View All
                            <ArrowRight className="h-4 w-4" />
                        </Button>
                    </Link>
                </CardHeader>
                <CardContent>
                    {uploadsLoading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
                            ))}
                        </div>
                    ) : uploadsData?.items.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            <FileCheck className="h-12 w-12 mx-auto mb-3 opacity-50" />
                            <p>No uploads yet</p>
                            <p className="text-sm">Upload your first inventory file to get started</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {uploadsData?.items.map((upload) => (
                                <Link
                                    key={upload.id}
                                    to={`/report/${upload.id}`}
                                    className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="p-2 bg-muted rounded-lg">
                                            <FileCheck className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="font-medium">{upload.filename}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {upload.client_name} • {formatRelativeTime(upload.uploaded_at)}
                                            </p>
                                        </div>
                                    </div>
                                    <StatusBadge status={upload.status} />
                                </Link>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
