import { useMutation } from '@tanstack/react-query';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import { useNavigate } from 'react-router-dom';

export function useLogin() {
    const login = useAuthStore((state) => state.login);
    const navigate = useNavigate();

    return useMutation({
        mutationFn: ({ email, password }: { email: string; password: string }) =>
            authApi.login(email, password),
        onSuccess: (data) => {
            // For now, we'll create a placeholder user since the login doesn't return user info
            login(data.access_token, { id: 0, email: '' });
            navigate('/');
        },
    });
}

export function useRegister() {
    const navigate = useNavigate();

    return useMutation({
        mutationFn: ({ email, password }: { email: string; password: string }) =>
            authApi.register(email, password),
        onSuccess: () => {
            navigate('/login');
        },
    });
}

export function useLogout() {
    const logout = useAuthStore((state) => state.logout);
    const navigate = useNavigate();

    return () => {
        logout();
        navigate('/login');
    };
}
