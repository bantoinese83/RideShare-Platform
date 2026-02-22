import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Power, MapPin, Navigation, User, DollarSign, List, Bell, LogOut } from 'lucide-react';
import { Auth } from './Auth';
import { User as SharedUser, Ride } from '@ride-share/shared';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

const API_GATEWAY = 'http://localhost:3000';

interface ExtendedRide extends Partial<Ride> {
  rider?: string;
  pickup?: string;
  distance?: string;
  fare?: string;
}

function App() {
  const [user, setUser] = useState<SharedUser | null>(() => {
    const saved = localStorage.getItem('driver_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(localStorage.getItem('driver_token'));
  const [isOnline, setIsOnline] = useState(false);
  const [incomingRequest, setIncomingRequest] = useState<ExtendedRide | null>(null);
  const [currentRide, setCurrentRide] = useState<ExtendedRide | null>(null);

  const onLogin = (newToken: string, newUser: SharedUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('driver_token', newToken);
    localStorage.setItem('driver_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('driver_token');
    localStorage.removeItem('driver_user');
  };

  const authHeader = {
    headers: { Authorization: `Bearer ${token}` },
  };

  useEffect(() => {
    if (isOnline && !incomingRequest && !currentRide) {
      const timer = setTimeout(() => {
        setIncomingRequest({
          id: 'ride-456',
          rider: 'Jane Doe',
          distance: '2.5 km',
          fare: '$12.50',
          pickup: '123 Market St',
        });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isOnline, incomingRequest, currentRide]);

  const acceptRide = async () => {
    if (!user || !incomingRequest) return;
    try {
      await axios.post(
        `${API_GATEWAY}/rides/accept`,
        { rideId: incomingRequest.id, driverId: user.id },
        authHeader
      );
      setCurrentRide(incomingRequest);
      setIncomingRequest(null);
    } catch (err) {
      console.error('Failed to accept ride', err);
    }
  };

  if (!token) {
    return <Auth onLogin={onLogin} />;
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
        <div className="font-bold text-lg">RideShare Driver</div>
        <div className="flex items-center gap-2.5">
          <Badge
            variant={isOnline ? 'default' : 'secondary'}
            className={cn(
              'text-xs font-bold',
              isOnline && 'bg-green-600 hover:bg-green-600'
            )}
          >
            {isOnline ? 'ONLINE' : 'OFFLINE'}
          </Badge>
          <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="relative flex flex-1 flex-col overflow-hidden">
        <div className="grid grid-cols-3 gap-2.5 bg-white p-4">
          <Card className="text-center">
            <CardContent className="p-2.5">
              <span className="mb-1 block text-[0.7rem] text-slate-500">Earnings</span>
              <span className="font-bold">$142.50</span>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-2.5">
              <span className="mb-1 block text-[0.7rem] text-slate-500">Trips</span>
              <span className="font-bold">12</span>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-2.5">
              <span className="mb-1 block text-[0.7rem] text-slate-500">Rating</span>
              <span className="font-bold">4.9⭐</span>
            </CardContent>
          </Card>
        </div>

        <div className="relative flex-1 bg-slate-200 bg-[radial-gradient(#d1d5db_1px,transparent_1px)] bg-[length:20px_20px]">
          {isOnline && (
            <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-all duration-1000">
              <Navigation className="text-black" fill="black" size={28} />
            </div>
          )}
          {currentRide && (
            <div className="absolute left-[40%] top-[40%] flex flex-col items-center transition-all duration-1000">
              <MapPin className="text-red-600" fill="rgb(220 38 38)" size={28} />
              <span className="mt-1 rounded bg-white px-1.5 py-0.5 text-xs shadow-sm">
                Pickup: {currentRide.pickup}
              </span>
            </div>
          )}
        </div>

        <div className="border-t border-slate-200 p-5">
          {!currentRide && (
            <Button
              className={cn(
                'flex w-full items-center justify-center gap-2.5 py-4 text-lg font-bold text-white',
                isOnline ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
              )}
              onClick={() => {
                setIsOnline(!isOnline);
                setIncomingRequest(null);
              }}
            >
              <Power className="h-5 w-5" />
              {isOnline ? 'Go Offline' : 'Go Online'}
            </Button>
          )}

          {currentRide && (
            <div className="space-y-2.5">
              <Card>
                <CardContent className="flex items-center gap-4 p-2.5">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-semibold">{currentRide.rider}</h4>
                    <p className="text-sm text-slate-500">Pickup: {currentRide.pickup}</p>
                  </div>
                </CardContent>
              </Card>
              <Button className="w-full">Navigate to Pickup</Button>
              <Button variant="secondary" className="w-full" onClick={() => setCurrentRide(null)}>
                Complete Ride
              </Button>
            </div>
          )}
        </div>

        <Dialog open={!!incomingRequest} onOpenChange={() => setIncomingRequest(null)}>
          <DialogContent className="max-w-[95vw] rounded-[20px] p-0 overflow-hidden">
            <DialogHeader className="flex flex-row items-center justify-center gap-2.5 bg-black px-5 py-5 text-white">
              <Bell className="h-5 w-5 animate-pulse" />
              <DialogTitle className="text-white">New Ride Request!</DialogTitle>
            </DialogHeader>
            <div className="space-y-2.5 p-5">
              <p>
                <strong>Rider:</strong> {incomingRequest?.rider}
              </p>
              <p>
                <strong>Pickup:</strong> {incomingRequest?.pickup}
              </p>
              <p>
                <strong>Distance:</strong> {incomingRequest?.distance}
              </p>
              <div className="flex items-center gap-1.5 border-t border-slate-200 pt-2.5 mt-2.5 text-lg font-bold text-green-600">
                <DollarSign size={18} />
                <span>Estimated Fare: {incomingRequest?.fare}</span>
              </div>
            </div>
            <div className="flex gap-2.5 border-t border-slate-200 p-5">
              <Button
                className="flex-1 bg-green-600 py-4 font-bold hover:bg-green-700"
                onClick={acceptRide}
              >
                ACCEPT
              </Button>
              <Button
                variant="destructive"
                className="flex-1 py-4 font-bold"
                onClick={() => setIncomingRequest(null)}
              >
                DECLINE
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>

      <nav className="flex border-t border-slate-200 bg-white py-2.5">
        <div className="flex flex-1 flex-col items-center text-xs text-black">
          <MapPin className="mb-1 h-5 w-5" />
          <span>Map</span>
        </div>
        <div className="flex flex-1 flex-col items-center text-xs text-slate-500">
          <List className="mb-1 h-5 w-5" />
          <span>Trips</span>
        </div>
        <div className="flex flex-1 flex-col items-center text-xs text-slate-500">
          <User className="mb-1 h-5 w-5" />
          <span>Profile</span>
        </div>
      </nav>
    </div>
  );
}

export default App;
