import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientsApi } from '@/lib/api';

export interface Client {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
    upload_count: number;
}

export function useClients() {
    return useQuery<Client[]>({
        queryKey: ['clients'],
        queryFn: clientsApi.list,
    });
}

export function useClient(id: number) {
    return useQuery<Client>({
        queryKey: ['clients', id],
        queryFn: () => clientsApi.get(id),
        enabled: !!id,
    });
}

export function useCreateClient() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (name: string) => clientsApi.create(name),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clients'] });
        },
    });
}

export function useUpdateClient() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, name }: { id: number; name: string }) =>
            clientsApi.update(id, name),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clients'] });
        },
    });
}

export function useDeleteClient() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => clientsApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clients'] });
        },
    });
}
