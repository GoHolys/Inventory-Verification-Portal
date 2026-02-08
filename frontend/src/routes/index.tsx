import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ProtectedRoute, PublicRoute } from './ProtectedRoute';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { UploadPage } from '@/pages/UploadPage';
import { HistoryPage } from '@/pages/HistoryPage';
import { ReportPage } from '@/pages/ReportPage';
import { ClientsPage } from '@/pages/ClientsPage';

const router = createBrowserRouter([
    {
        element: <PublicRoute />,
        children: [
            { path: '/login', element: <LoginPage /> },
            { path: '/register', element: <RegisterPage /> },
        ],
    },
    {
        element: <ProtectedRoute />,
        children: [
            { path: '/', element: <DashboardPage /> },
            { path: '/upload', element: <UploadPage /> },
            { path: '/history', element: <HistoryPage /> },
            { path: '/report/:id', element: <ReportPage /> },
            { path: '/clients', element: <ClientsPage /> },
        ],
    },
]);

export function AppRouter() {
    return <RouterProvider router={router} />;
}
