import { useState } from 'react';
import { useClients, useCreateClient, useDeleteClient } from '@/hooks/use-clients';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatDate } from '@/lib/utils';
import { Users, Plus, Trash2, FileCheck, Loader2 } from 'lucide-react';

export function ClientsPage() {
    const { data: clients, isLoading } = useClients();
    const createMutation = useCreateClient();
    const deleteMutation = useDeleteClient();

    const [newClientName, setNewClientName] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newClientName.trim()) return;

        setError(null);
        try {
            await createMutation.mutateAsync(newClientName);
            setNewClientName('');
        } catch (err: unknown) {
            const error = err as { response?: { data?: { detail?: string } } };
            setError(error.response?.data?.detail || 'Failed to create client');
        }
    };

    const handleDelete = async (id: number, name: string) => {
        if (!confirm(`Are you sure you want to delete "${name}"? All associated uploads will also be deleted.`)) {
            return;
        }

        try {
            await deleteMutation.mutateAsync(id);
        } catch {
            setError('Failed to delete client');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold">Clients</h1>
                <p className="text-muted-foreground mt-1">
                    Manage clients for organizing uploads
                </p>
            </div>

            {/* Create Client */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Plus className="h-5 w-5" />
                        Add New Client
                    </CardTitle>
                    <CardDescription>
                        Create a new client to organize inventory uploads
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleCreate} className="flex gap-4">
                        <div className="flex-1">
                            <Label htmlFor="clientName" className="sr-only">
                                Client Name
                            </Label>
                            <Input
                                id="clientName"
                                placeholder="Enter client name"
                                value={newClientName}
                                onChange={(e) => setNewClientName(e.target.value)}
                            />
                        </div>
                        <Button type="submit" disabled={createMutation.isPending}>
                            {createMutation.isPending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <>
                                    <Plus className="h-4 w-4 mr-1" />
                                    Add Client
                                </>
                            )}
                        </Button>
                    </form>
                    {error && (
                        <p className="mt-2 text-sm text-destructive">{error}</p>
                    )}
                </CardContent>
            </Card>

            {/* Clients List */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        All Clients
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
                            ))}
                        </div>
                    ) : clients?.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                            <p>No clients yet</p>
                            <p className="text-sm">Add your first client above</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left py-3 px-4 font-medium">Name</th>
                                        <th className="text-left py-3 px-4 font-medium">Uploads</th>
                                        <th className="text-left py-3 px-4 font-medium">Created</th>
                                        <th className="text-left py-3 px-4 font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {clients?.map((client) => (
                                        <tr
                                            key={client.id}
                                            className="border-b hover:bg-muted/50 transition-colors"
                                        >
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-2">
                                                    <Users className="h-4 w-4 text-muted-foreground" />
                                                    <span className="font-medium">{client.name}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-1 text-muted-foreground">
                                                    <FileCheck className="h-4 w-4" />
                                                    {client.upload_count}
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-muted-foreground text-sm">
                                                {formatDate(client.created_at)}
                                            </td>
                                            <td className="py-3 px-4">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                                    onClick={() => handleDelete(client.id, client.name)}
                                                    disabled={deleteMutation.isPending}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
