import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadsApi } from '@/lib/api';

export interface Upload {
    id: number;
    client_id: number;
    client_name: string;
    filename: string;
    file_type: string;
    status: 'pending' | 'passed' | 'failed';
    uploaded_at: string;
    row_count: number | null;
    validation_summary: {
        total_rules: number;
        passed: number;
        failed: number;
        overall_passed: boolean;
    } | null;
}

export interface UploadListResponse {
    items: Upload[];
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
}

export interface ValidationResult {
    id: number;
    rule_name: string;
    passed: boolean;
    details: Record<string, unknown> | null;
    created_at: string;
}

export interface ValidationReport {
    upload_id: number;
    filename: string;
    client_name: string;
    uploaded_at: string;
    status: string;
    row_count: number | null;
    overall_passed: boolean;
    total_rules: number;
    passed_rules: number;
    failed_rules: number;
    results: ValidationResult[];
}

export function useUploads(params?: { clientId?: number; page?: number; pageSize?: number }) {
    return useQuery<UploadListResponse>({
        queryKey: ['uploads', params],
        queryFn: () => uploadsApi.list({
            client_id: params?.clientId,
            page: params?.page || 1,
            page_size: params?.pageSize || 10,
        }),
    });
}

export function useUploadReport(id: number) {
    return useQuery<ValidationReport>({
        queryKey: ['uploads', id, 'report'],
        queryFn: () => uploadsApi.get(id),
        enabled: !!id,
    });
}

export function useUploadFile() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ clientId, file }: { clientId: number; file: File }) =>
            uploadsApi.upload(clientId, file),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['uploads'] });
            queryClient.invalidateQueries({ queryKey: ['clients'] });
        },
    });
}

export function useDeleteUpload() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => uploadsApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['uploads'] });
            queryClient.invalidateQueries({ queryKey: ['clients'] });
        },
    });
}
