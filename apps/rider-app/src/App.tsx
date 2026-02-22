import React, { useState, useMemo } from 'react';
import axios from 'axios';
import { MapPin, Navigation, User, Bell, Search, DollarSign, LogOut } from 'lucide-react';
import { Auth } from './Auth';
import { User as SharedUser, PricingResponse, RideStatus } from '@ride-share/shared';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

const API_GATEWAY = 'http://localhost:3000';

function App() {
  const [user, setUser] = useState<SharedUser | null>(() => {
    const saved = localStorage.getItem('rider_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(localStorage.getItem('rider_token'));
  const [destination, setDestination] = useState('');
  const [pricing, setPricing] = useState<PricingResponse | null>(null);
  const [status, setStatus] = useState<RideStatus | 'idle' | 'matching'>('idle');

  const api = useMemo(() => {
    const client = axios.create({ baseURL: API_GATEWAY });
    if (token) {
      client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    return client;
  }, [token]);

  const onLogin = (newToken: string, newUser: SharedUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('rider_token', newToken);
    localStorage.setItem('rider_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('rider_token');
    localStorage.removeItem('rider_user');
  };

  const calculatePrice = async () => {
    if (!destination) return;
    try {
      const response = await api.get<PricingResponse>(`/pricing/calculate?distance=10`);
      setPricing(response.data);
    } catch (err) {
      console.error('Failed to calculate pricing', err);
    }
  };

  const requestRide = async () => {
    if (!user || !pricing) return;
    setStatus('matching');
    try {
      await api.post(`/rides/request`, {
        riderId: user.id,
        pickupLat: 40.7128,
        pickupLng: -74.006,
        pickupAddress: 'Current Location',
        destLat: 40.7306,
        destLng: -73.9352,
        destAddress: destination,
        totalFare: parseFloat(pricing.total),
        baseFare: pricing.baseFare,
        surgeMultiplier: pricing.surgeMultiplier,
      });
      setTimeout(() => setStatus(RideStatus.ACCEPTED), 3000);
    } catch (err) {
      console.error('Ride request failed', err);
      setStatus('idle');
    }
  };

  if (!token) {
    return <Auth onLogin={onLogin} />;
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
        <div className="font-bold text-lg">RideShare Rider</div>
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-semibold">{user?.name}</span>
          <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="relative flex-1">
        <div className="relative h-[70%] bg-slate-200 bg-[radial-gradient(#d1d5db_1px,transparent_1px)] bg-[length:20px_20px]">
          <div className="absolute left-[30%] top-[40%] transition-all duration-1000 ease-in-out">
            <MapPin className="text-blue-600" fill="rgb(37 99 235)" size={32} />
          </div>
          {status === RideStatus.ACCEPTED && (
            <div className="absolute left-[60%] top-[50%] flex flex-col items-center transition-all duration-1000 ease-in-out">
              <Navigation className="text-green-600" fill="rgb(22 163 74)" size={24} />
              <span className="mt-1 rounded bg-white px-1.5 py-0.5 text-xs shadow-sm">
                Driver (Arriving 3m)
              </span>
            </div>
          )}
        </div>

        <Card className="absolute bottom-0 w-full rounded-t-[20px] border-t shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
          <CardContent className="space-y-4 p-5">
            {status === 'idle' && (
              <div className="flex flex-col gap-4">
                <div className="relative flex items-center gap-2.5 rounded-lg bg-slate-100 px-3 py-3">
                  <Search className="h-[18px] w-[18px] shrink-0 text-slate-500" />
                  <Input
                    placeholder="Where to?"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    onBlur={calculatePrice}
                    className="border-0 bg-transparent p-0 shadow-none focus-visible:ring-0"
                  />
                </div>

                {pricing && (
                  <div className="space-y-2.5 border-t border-slate-200 pt-4">
                    <div className="flex justify-between font-bold text-lg">
                      <span>Standard Economy</span>
                      <span>${pricing.total}</span>
                    </div>
                    {pricing.surgeMultiplier > 1 && (
                      <div className="flex items-center gap-1 text-amber-600 text-sm">
                        <DollarSign size={14} />
                        High Demand Pricing (x{pricing.surgeMultiplier})
                      </div>
                    )}
                    <Button className="w-full" onClick={requestRide}>
                      Confirm RideShare
                    </Button>
                  </div>
                )}
              </div>
            )}

            {status === 'matching' && (
              <div className="py-5 text-center">
                <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-black" />
                <h3 className="font-semibold">Matching you with a driver...</h3>
              </div>
            )}

            {status === RideStatus.ACCEPTED && (
              <div className="space-y-5 text-left">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-slate-200 font-bold">JS</AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-semibold">John Smith</h4>
                    <p className="text-sm text-slate-500">Toyota Camry • 4.9⭐</p>
                  </div>
                </div>
                <div className="flex gap-2.5">
                  <Button variant="secondary" className="flex-1">
                    Message
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={() => setStatus('idle')}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <nav className="flex border-t border-slate-200 bg-white py-2.5">
        <div className={cn('flex flex-1 flex-col items-center text-xs text-slate-500', 'text-black')}>
          <Navigation className="mb-1 h-5 w-5" />
          <span>Ride</span>
        </div>
        <div className="flex flex-1 flex-col items-center text-xs text-slate-500">
          <Bell className="mb-1 h-5 w-5" />
          <span>Activity</span>
        </div>
        <div className="flex flex-1 flex-col items-center text-xs text-slate-500">
          <User className="mb-1 h-5 w-5" />
          <span>Account</span>
        </div>
      </nav>
    </div>
  );
}

export default App;
