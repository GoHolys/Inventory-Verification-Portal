import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth.store';
import { useLogout } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import {
    LayoutDashboard,
    Upload,
    History,
    Users,
    LogOut,
    Menu,
    FileCheck,
} from 'lucide-react';
import { useUIStore } from '@/stores/ui.store';

const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Upload', href: '/upload', icon: Upload },
    { name: 'History', href: '/history', icon: History },
    { name: 'Clients', href: '/clients', icon: Users },
];

export function Header() {
    const user = useAuthStore((state) => state.user);
    const logout = useLogout();
    const toggleSidebar = useUIStore((state) => state.toggleSidebar);

    return (
        <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-14 items-center gap-4 px-4 lg:px-6">
                <Button
                    variant="ghost"
                    size="icon"
                    className="lg:hidden"
                    onClick={toggleSidebar}
                >
                    <Menu className="h-5 w-5" />
                </Button>

                <div className="flex items-center gap-2">
                    <FileCheck className="h-6 w-6 text-primary" />
                    <span className="font-semibold text-lg hidden sm:inline">
                        Inventory Portal
                    </span>
                </div>

                <div className="ml-auto flex items-center gap-4">
                    {user && (
                        <span className="text-sm text-muted-foreground hidden sm:inline">
                            {user.email}
                        </span>
                    )}
                    <Button variant="ghost" size="sm" onClick={logout}>
                        <LogOut className="h-4 w-4 mr-2" />
                        Logout
                    </Button>
                </div>
            </div>
        </header>
    );
}

export function Sidebar() {
    const location = useLocation();
    const sidebarOpen = useUIStore((state) => state.sidebarOpen);

    return (
        <aside
            className={cn(
                'fixed left-0 top-14 z-30 h-[calc(100vh-3.5rem)] w-64 border-r bg-background transition-transform lg:translate-x-0',
                sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            )}
        >
            <nav className="flex flex-col gap-1 p-4">
                {navigation.map((item) => {
                    const isActive = location.pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            to={item.href}
                            className={cn(
                                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                isActive
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                            )}
                        >
                            <item.icon className="h-4 w-4" />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}

interface LayoutProps {
    children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
    const sidebarOpen = useUIStore((state) => state.sidebarOpen);

    return (
        <div className="min-h-screen bg-background">
            <Header />
            <Sidebar />
            <main
                className={cn(
                    'min-h-[calc(100vh-3.5rem)] transition-[margin] lg:ml-64',
                    sidebarOpen ? 'ml-64' : 'ml-0'
                )}
            >
                <div className="container mx-auto p-6">{children}</div>
            </main>
        </div>
    );
}
