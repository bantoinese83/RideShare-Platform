import React, { useState } from 'react';
import axios from 'axios';
import { User as SharedUser } from '@ride-share/shared';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const API_GATEWAY = 'http://localhost:3000';

interface AuthProps {
  onLogin: (token: string, user: SharedUser) => void;
}

export function Auth({ onLogin }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isLogin) {
        const res = await axios.post(`${API_GATEWAY}/users/login`, { email, password });
        onLogin(res.data.token, res.data.user);
      } else {
        await axios.post(`${API_GATEWAY}/users/register`, {
          email,
          password,
          name,
          role: 'DRIVER',
        });
        setIsLogin(true);
        alert('Registration successful! Please login.');
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.error || 'Authentication failed');
      } else {
        setError('An unexpected error occurred');
      }
    }
  };

  return (
    <div className="flex h-full items-center justify-center bg-white p-5">
      <Card className="w-full max-w-sm text-center">
        <CardHeader>
          <CardTitle className="text-2xl font-extrabold">
            {isLogin ? 'Driver Login' : 'Become a Driver'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {!isLogin && (
              <div className="grid gap-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}
            <Button type="submit" className="w-full">
              {isLogin ? 'Login' : 'Apply Now'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button
            variant="link"
            className="text-slate-500"
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? 'Want to drive with us? Sign up' : 'Already have an account? Login'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
