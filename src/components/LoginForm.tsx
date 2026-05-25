import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';

const LoginForm: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await login(userId.trim(), password);
    setLoading(false);
    if (res.ok) navigate('/', { replace: true });
    else setError(res.error ?? 'Login failed');
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="userId" className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
          User ID
        </Label>
        <Input
          id="userId"
          autoFocus
          autoComplete="username"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          className="font-mono bg-input border-border focus-visible:ring-primary"
          placeholder="admin"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password" className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
          Password
        </Label>
        <div className="relative">
          <Input
            id="password"
            type={showPwd ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="font-mono bg-input border-border pr-10 focus-visible:ring-primary"
            placeholder="••••••••"
            required
          />
          <button
            type="button"
            onClick={() => setShowPwd((s) => !s)}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-primary transition-colors"
            aria-label={showPwd ? 'Hide password' : 'Show password'}
          >
            {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {error && (
        <div className="text-xs font-mono text-destructive border border-destructive/40 bg-destructive/10 rounded px-3 py-2">
          {error}
        </div>
      )}

      <Button
        type="submit"
        disabled={loading}
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold tracking-wide glow-border"
      >
        <LogIn className="w-4 h-4" />
        {loading ? 'AUTHENTICATING...' : 'LOGIN'}
      </Button>
    </form>
  );
};

export default LoginForm;
