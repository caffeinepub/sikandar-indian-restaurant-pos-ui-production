import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '../auth/AuthProvider';
import { useUserProfile, useSaveUserProfile } from '../hooks/useQueries';
import { POSRole } from '../backend';
import { toast } from 'sonner';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { data: userProfile, isLoading: profileLoading } = useUserProfile();
  const saveProfile = useSaveUserProfile();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Simulate authentication - in production this would validate credentials
      // For now, we'll use a simple role assignment based on username
      let role: POSRole = POSRole.cashier;
      if (username.toLowerCase().includes('owner')) {
        role = POSRole.owner;
      } else if (username.toLowerCase().includes('manager')) {
        role = POSRole.manager;
      }

      const profile = {
        name: username,
        posRole: role,
      };

      // Save profile to backend
      await saveProfile.mutateAsync(profile);

      // Login to frontend
      login(profile);

      // Redirect based on role
      if (role === POSRole.cashier) {
        navigate({ to: '/' });
      } else {
        navigate({ to: '/dashboard' });
      }

      toast.success('Login successful');
    } catch (error) {
      toast.error('Login failed. Please try again.');
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">Sikandar Restaurant</CardTitle>
          <CardDescription>Point of Sale System</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="username">Username / Mobile</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username or mobile"
                required
                className="h-12 text-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="h-12 text-lg"
              />
            </div>
            <Button type="submit" className="w-full h-12 text-lg" disabled={isLoading}>
              {isLoading ? 'Logging in...' : 'Login'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
