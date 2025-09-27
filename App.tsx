
import React from 'react';
import { useAuth } from './context/AuthContext';
import LoginScreen from './components/LoginScreen';
import PatronDashboard from './components/PatronDashboard';
import CoiffeurDashboard from './components/CoiffeurDashboard';
import { Role } from './types';

const AppHeader: React.FC<{ onLogout: () => void, userName: string }> = ({ onLogout, userName }) => (
    <header className="bg-white shadow-md p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-indigo-600">Salon Connect</h1>
        <div className="flex items-center">
            <span className="text-slate-700 mr-4">Bienvenue, {userName}</span>
            <button 
                onClick={onLogout} 
                className="bg-slate-200 text-slate-800 font-semibold py-2 px-4 rounded-lg hover:bg-slate-300 transition"
            >
                Déconnexion
            </button>
        </div>
    </header>
);

const App: React.FC = () => {
  const { currentUser, logout } = useAuth();

  const renderDashboard = () => {
    if (!currentUser) return null;

    let dashboard;
    if (currentUser.role === Role.Patron) {
      dashboard = <PatronDashboard />;
    } else if (currentUser.role === Role.Coiffeur) {
      dashboard = <CoiffeurDashboard />;
    } else {
      return <div>Rôle non reconnu.</div>;
    }
    
    return (
        <div className="min-h-screen bg-slate-100">
            <AppHeader onLogout={logout} userName={currentUser.nom}/>
            <main>
                {dashboard}
            </main>
        </div>
    );
  };

  return (
    <>
      {currentUser ? renderDashboard() : <LoginScreen />}
    </>
  );
};

export default App;
