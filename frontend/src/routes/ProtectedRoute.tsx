import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth.store';
import { Layout } from '@/components/layout/Layout';

export function ProtectedRoute() {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const token = useAuthStore((state) => state.token);

    // Check both isAuthenticated flag and token presence
    if (!isAuthenticated || !token) {
        return <Navigate to="/login" replace />;
    }

    return (
        <Layout>
            <Outlet />
        </Layout>
    );
}

export function PublicRoute() {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const token = useAuthStore((state) => state.token);

    // Redirect to dashboard if already authenticated
    if (isAuthenticated && token) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}
