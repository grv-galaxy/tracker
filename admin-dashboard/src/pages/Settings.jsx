import { useState } from 'react';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Shield, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Settings() {
  const { logout } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    
    setIsLoading(true);
    try {
      const res = await client.post('/admin/change-password', { currentPassword, newPassword });
      if (res.data.success) {
        toast.success('Password changed successfully. Please log in again.');
        // The backend cleared the cookie and bumped tokenVersion, so we must logout the frontend
        logout();
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight mb-1">Settings</h1>
        <p className="text-textMuted text-sm">Manage your account security.</p>
      </div>

      <div className="glass rounded-xl border border-border overflow-hidden">
        <div className="p-6 border-b border-border bg-surface/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center border border-border">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Change Password</h2>
              <p className="text-sm text-textMuted">This will invalidate all current sessions.</p>
            </div>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-textMuted mb-1.5 uppercase tracking-wider">Current Password</label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-2.5 w-4 h-4 text-textMuted" />
              <input 
                type="password" required value={currentPassword} onChange={e => setCurrentPassword(e.target.value)}
                className="w-full bg-surface border border-border rounded-lg py-2.5 pl-10 pr-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-textMuted mb-1.5 uppercase tracking-wider">New Password</label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-2.5 w-4 h-4 text-textMuted" />
              <input 
                type="password" required value={newPassword} onChange={e => setNewPassword(e.target.value)}
                className="w-full bg-surface border border-border rounded-lg py-2.5 pl-10 pr-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <p className="text-xs text-textMuted mt-2">Must be at least 8 characters long.</p>
          </div>

          <div className="pt-4">
            <button 
              type="submit" disabled={isLoading}
              className="bg-primary hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
