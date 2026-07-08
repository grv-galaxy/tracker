import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Link as LinkIcon, Users, Settings, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DashboardLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const navItems = [
    { to: '/overview', icon: LayoutDashboard, label: 'Overview' },
    { to: '/links', icon: LinkIcon, label: 'Tracked Links' },
    { to: '/sessions', icon: Users, label: 'Sessions' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 glass border-r border-border flex flex-col z-20">
        <div className="p-6">
          <h2 className="text-lg font-bold tracking-tight bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
            Analytics
          </h2>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => (
             <NavLink
               key={item.to}
               to={item.to}
               className={({ isActive }) => 
                 `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                   isActive 
                     ? 'bg-primary/10 text-primary' 
                     : 'text-textMuted hover:bg-surface hover:text-textMain'
                 }`
               }
             >
               <item.icon className="w-4 h-4" />
               {item.label}
             </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-border">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-textMuted hover:bg-red-500/10 hover:text-red-500 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-h-screen animate-fade-in relative">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
