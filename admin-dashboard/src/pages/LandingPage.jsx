import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Code, ExternalLink, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LandingPage() {
  const [showLogin, setShowLogin] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const success = await login(username, password);
      if (success) {
        toast.success('Access granted');
        navigate('/overview');
      } else {
        toast.error('Invalid credentials or account locked');
      }
    } catch (err) {
      toast.error('Failed to communicate with server');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6 relative overflow-hidden">
      
      {/* Decorative Background Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

      <main className="glass max-w-md w-full rounded-2xl p-8 z-10 animate-fade-in relative border border-border">
        
        {!showLogin ? (
          <div className="text-center animate-slide-up">
            <div className="w-16 h-16 bg-surface/50 rounded-2xl border border-border flex items-center justify-center mx-auto mb-6 shadow-inner">
              <ExternalLink className="w-8 h-8 text-primary" />
            </div>
            
            <h1 className="text-3xl font-bold mb-3 tracking-tight">Portfolio Analytics</h1>
            <p className="text-textMuted text-sm mb-8 leading-relaxed">
              A custom analytics engine I built to track engagement on my portfolio — no Google Analytics involved.
            </p>

            <button 
              onClick={() => setShowLogin(true)}
              className="group relative w-full flex justify-center items-center gap-2 py-3 px-4 border border-border rounded-xl text-sm font-medium bg-surface hover:bg-surfaceHover transition-all shadow-sm"
            >
              <Lock className="w-4 h-4 text-textMuted group-hover:text-primary transition-colors" />
              Admin Login
            </button>
            
            <a 
              href="https://github.com/thakurgauravkr/tracker" 
              target="_blank" rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-xs text-textMuted hover:text-textMain transition-colors"
            >
              <Code className="w-4 h-4" /> View Source on GitHub
            </a>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="animate-slide-up">
             <div className="flex items-center gap-3 mb-8">
              <button 
                type="button" 
                onClick={() => setShowLogin(false)}
                className="text-textMuted hover:text-textMain transition-colors"
              >
                ← Back
              </button>
              <h2 className="text-xl font-semibold">Admin Access</h2>
             </div>

             <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-textMuted mb-1.5 uppercase tracking-wider">Username</label>
                <input 
                  type="text" 
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full bg-surface border border-border rounded-lg py-2.5 px-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  placeholder="admin@domain.com"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-textMuted mb-1.5 uppercase tracking-wider">Password</label>
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-surface border border-border rounded-lg py-2.5 px-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  placeholder="••••••••"
                />
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium bg-primary hover:bg-blue-600 text-white transition-colors disabled:opacity-50 mt-6"
              >
                {isLoading ? 'Authenticating...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
              </button>
             </div>
          </form>
        )}
      </main>
    </div>
  );
}
