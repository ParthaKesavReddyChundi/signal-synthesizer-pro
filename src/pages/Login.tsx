import React from 'react';
import { Navigate } from 'react-router-dom';
import { Radio } from 'lucide-react';
import LoginForm from '@/components/LoginForm';
import { useAuth } from '@/context/AuthContext';

const Login: React.FC = () => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="instrument-panel rounded-lg glow-border p-8">
          <div className="flex items-center gap-3 mb-6 pb-5 border-b border-border">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <Radio className="w-5 h-5 text-primary" />
            <h1 className="text-base font-bold tracking-wide">
              Radar <span className="text-primary glow-text">Access Terminal</span>
            </h1>
          </div>

          <div className="mb-6">
            <h2 className="text-lg font-bold text-foreground mb-1">Sign in</h2>
            <p className="text-xs text-muted-foreground font-mono">
              Authorized personnel only
            </p>
          </div>

          <LoginForm />

          <div className="mt-6 pt-4 border-t border-border text-[10px] text-muted-foreground font-mono text-center tracking-wider">
            SECURE CHANNEL · v1.0
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
