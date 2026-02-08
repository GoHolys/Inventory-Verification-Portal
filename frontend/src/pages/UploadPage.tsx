import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClients, useCreateClient } from '@/hooks/use-clients';
import { useUploadFile } from '@/hooks/use-uploads';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Upload, FileSpreadsheet, Loader2, Plus, CheckCircle } from 'lucide-react';

export function UploadPage() {
    const navigate = useNavigate();
    const { data: clients, isLoading: clientsLoading } = useClients();
    const uploadMutation = useUploadFile();
    const createClientMutation = useCreateClient();

    const [selectedClientId, setSelectedClientId] = useState<string>('');
    const [file, setFile] = useState<File | null>(null);
    const [dragActive, setDragActive] = useState(false);
    const [newClientName, setNewClientName] = useState('');
    const [showNewClient, setShowNewClient] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile && isValidFile(droppedFile)) {
            setFile(droppedFile);
            setError(null);
        } else {
            setError('Please upload a CSV or Excel file (.csv, .xlsx, .xls)');
        }
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile && isValidFile(selectedFile)) {
            setFile(selectedFile);
            setError(null);
        } else if (selectedFile) {
            setError('Please upload a CSV or Excel file (.csv, .xlsx, .xls)');
        }
    };

    const isValidFile = (file: File): boolean => {
        const validExtensions = ['.csv', '.xlsx', '.xls'];
        return validExtensions.some((ext) => file.name.toLowerCase().endsWith(ext));
    };

    const handleCreateClient = async () => {
        if (!newClientName.trim()) return;
        try {
            const newClient = await createClientMutation.mutateAsync(newClientName);
            setSelectedClientId(String(newClient.id));
            setNewClientName('');
            setShowNewClient(false);
        } catch {
            setError('Failed to create client');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!selectedClientId) {
            setError('Please select a client');
            return;
        }
        if (!file) {
            setError('Please select a file');
            return;
        }

        try {
            const upload = await uploadMutation.mutateAsync({
                clientId: parseInt(selectedClientId),
                file,
            });
            navigate(`/report/${upload.id}`);
        } catch (err: unknown) {
            const error = err as { response?: { data?: { detail?: string } } };
            setError(error.response?.data?.detail || 'Upload failed. Please try again.');
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold">Upload Inventory</h1>
                <p className="text-muted-foreground mt-1">
                    Upload a CSV or Excel file for validation
                </p>
            </div>

            <form onSubmit={handleSubmit}>
                <Card>
                    <CardHeader>
                        <CardTitle>Upload Details</CardTitle>
                        <CardDescription>
                            Select a client and upload your inventory file
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {error && (
                            <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                                {error}
                            </div>
                        )}

                        {/* Client Selection */}
                        <div className="space-y-2">
                            <Label>Client</Label>
                            {showNewClient ? (
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Enter client name"
                                        value={newClientName}
                                        onChange={(e) => setNewClientName(e.target.value)}
                                    />
                                    <Button
                                        type="button"
                                        onClick={handleCreateClient}
                                        disabled={createClientMutation.isPending}
                                    >
                                        {createClientMutation.isPending ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            'Add'
                                        )}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setShowNewClient(false)}
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    <Select
                                        value={selectedClientId}
                                        onValueChange={setSelectedClientId}
                                        disabled={clientsLoading}
                                    >
                                        <SelectTrigger className="flex-1">
                                            <SelectValue placeholder="Select a client" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {clients?.map((client) => (
                                                <SelectItem key={client.id} value={String(client.id)}>
                                                    {client.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setShowNewClient(true)}
                                    >
                                        <Plus className="h-4 w-4 mr-1" />
                                        New
                                    </Button>
                                </div>
                            )}
                        </div>

                        {/* File Upload Zone */}
                        <div className="space-y-2">
                            <Label>File</Label>
                            <div
                                className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${dragActive
                                        ? 'border-primary bg-primary/5'
                                        : file
                                            ? 'border-success bg-success/5'
                                            : 'border-border hover:border-primary/50'
                                    }`}
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                            >
                                <input
                                    type="file"
                                    accept=".csv,.xlsx,.xls"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />

                                {file ? (
                                    <div className="space-y-2">
                                        <CheckCircle className="h-10 w-10 mx-auto text-success" />
                                        <p className="font-medium">{file.name}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {(file.size / 1024 / 1024).toFixed(2)} MB
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <FileSpreadsheet className="h-10 w-10 mx-auto text-muted-foreground" />
                                        <p className="font-medium">Drop your file here or click to browse</p>
                                        <p className="text-sm text-muted-foreground">
                                            Supports CSV, XLSX, and XLS files
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Submit Button */}
                        <Button
                            type="submit"
                            className="w-full"
                            size="lg"
                            disabled={uploadMutation.isPending || !file || !selectedClientId}
                        >
                            {uploadMutation.isPending ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Uploading & Validating...
                                </>
                            ) : (
                                <>
                                    <Upload className="mr-2 h-4 w-4" />
                                    Upload & Validate
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>
            </form>
        </div>
    );
}
