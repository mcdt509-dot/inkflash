import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from './lib/firebase';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Create } from './pages/Create';
import { Profile } from './pages/Profile';
import { updateArtistProfile } from './lib/dbService';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [user, loading] = useAuthState(auth);
  if (loading) return null;
  if (!user) return <Navigate to="/" />;
  return <>{children}</>;
}

export default function App() {
  const [user] = useAuthState(auth);

  useEffect(() => {
    if (user) {
      // Auto-update profile
      updateArtistProfile(user.uid, {
        displayName: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
      });
    }
  }, [user]);

  return (
    <Router>
      <div className="min-h-screen">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={
            <ProtectedRoute>
              <Create />
            </ProtectedRoute>
          } />
          <Route path="/profile/:userId" element={<Profile />} />
        </Routes>
      </div>
    </Router>
  );
}
