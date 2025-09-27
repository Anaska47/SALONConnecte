import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Card from './common/Card';

const LoginScreen: React.FC = () => {
  const [selectedEmail, setSelectedEmail] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const { login, users } = useAuth();
  
  useEffect(() => {
    if (users && users.length > 0) {
      setSelectedEmail(users[0].email);
      
      console.log("--- IDENTIFIANTS DE TEST ---");
      console.log("Pour tester l'application, utilisez l'un des comptes suivants :");
      users.forEach(user => {
          if (user.statut === 'actif') {
              console.log(`- Rôle: ${user.role}, Email: ${user.email}, PIN: ${user.pin}`);
          }
      });
      console.log("----------------------------");
    }
  }, [users]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmail) {
      setError('Veuillez sélectionner un email.');
      return;
    }
    if (login(selectedEmail, pin)) {
      setError('');
    } else {
      setError('Email ou PIN incorrect.');
      setPin('');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <Card className="w-full max-w-sm">
        <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-slate-800">Salon Connect</h1>
            <p className="text-slate-500">Connectez-vous à votre espace</p>
        </div>
        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <select
              id="email"
              value={selectedEmail}
              onChange={(e) => setSelectedEmail(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              {users.filter(u => u.statut === 'actif').map(user => (
                <option key={user.id} value={user.email}>{user.email}</option>
              ))}
            </select>
          </div>
          <div className="mb-6">
            <label htmlFor="pin" className="block text-sm font-medium text-slate-700 mb-1">PIN (4 chiffres)</label>
            <input
              id="pin"
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              maxLength={4}
              pattern="\d{4}"
              className="w-full p-3 border border-slate-300 rounded-lg text-center tracking-[1em] focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="••••"
            />
          </div>
          {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}
          <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-300">
            Connexion
          </button>
        </form>
      </Card>
    </div>
  );
};

export default LoginScreen;