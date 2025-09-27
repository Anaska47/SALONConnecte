import React, { useState, useMemo } from 'react';
import { Salon, Role } from '../types';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import Card from './common/Card';

const AddSalonModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { currentUser } = useAuth();
    const { addSalon } = useData();
    const [nom, setNom] = useState('');
    const [adresse, setAdresse] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentUser) return;
        addSalon({ nom, adresse, patronPrincipalId: currentUser.id });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
            <Card className="w-full max-w-md">
                <h3 className="text-xl font-bold mb-4">Ajouter un nouveau salon</h3>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Nom du salon</label>
                        <input type="text" value={nom} onChange={e => setNom(e.target.value)} className="w-full p-2 border rounded" required />
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Adresse</label>
                        <input type="text" value={adresse} onChange={e => setAdresse(e.target.value)} className="w-full p-2 border rounded" required />
                    </div>
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={onClose} className="bg-slate-300 px-4 py-2 rounded">Annuler</button>
                        <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded">Créer</button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

const SalonDetailModal: React.FC<{ salon: Salon; onClose: () => void }> = ({ salon, onClose }) => {
    const { data, addUser, addEmploye, addAssociation } = useData();
    const { currentUser } = useAuth();

    const [newCoiffeurName, setNewCoiffeurName] = useState('');
    const [newCoiffeurEmail, setNewCoiffeurEmail] = useState('');
    const [newCoiffeurPin, setNewCoiffeurPin] = useState('');
    const [newAssociateId, setNewAssociateId] = useState('');

    const { coiffeurs, associes } = useMemo(() => {
        const salonEmployes = data.employes.filter(e => e.salonId === salon.id);
        const coiffeurUserIds = salonEmployes.map(e => e.userId);
        const coiffeurs = data.users.filter(u => coiffeurUserIds.includes(u.id));

        const salonAssocies = data.associations.filter(a => a.salonId === salon.id);
        const associeUserIds = salonAssocies.map(a => a.patronId);
        const associes = data.users.filter(u => associeUserIds.includes(u.id));

        return { coiffeurs, associes };
    }, [data, salon.id]);

    const handleAddCoiffeur = (e: React.FormEvent) => {
        e.preventDefault();
        const newUser = addUser({ nom: newCoiffeurName, email: newCoiffeurEmail, pin: newCoiffeurPin });
        addEmploye({ userId: newUser.id, salonId: salon.id, nomAffichage: `${newCoiffeurName.split(' ')[0]} ${newCoiffeurName.split(' ').slice(-1)[0][0]}.` });
        setNewCoiffeurName('');
        setNewCoiffeurEmail('');
        setNewCoiffeurPin('');
    };

    const handleAddAssocie = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newAssociateId) return;
        addAssociation({ salonId: salon.id, patronId: newAssociateId });
        setNewAssociateId('');
    };
    
    const availablePatrons = data.users.filter(u => 
        u.role === Role.Patron &&
        u.id !== salon.patronPrincipalId &&
        u.id !== currentUser?.id &&
        !associes.some(a => a.id === u.id)
    );

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
            <Card className="w-full max-w-2xl h-full max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">Gérer le salon : {salon.nom}</h3>
                    <button onClick={onClose} className="text-2xl">&times;</button>
                </div>
                <div className="flex-grow overflow-y-auto pr-2 space-y-6">
                    {/* Coiffeurs Management */}
                    <div className="p-4 bg-slate-50 rounded-lg">
                        <h4 className="font-semibold text-lg mb-2">Coiffeurs</h4>
                        <ul className="mb-4 space-y-1">
                            {coiffeurs.map(c => <li key={c.id} className="p-2 bg-white rounded shadow-sm">{c.nom}</li>)}
                        </ul>
                        <form onSubmit={handleAddCoiffeur} className="p-3 border-t">
                            <h5 className="font-semibold mb-2">Ajouter un coiffeur</h5>
                            <input type="text" placeholder="Nom complet" value={newCoiffeurName} onChange={e => setNewCoiffeurName(e.target.value)} className="w-full p-2 mb-2 border rounded" required />
                            <input type="email" placeholder="Email" value={newCoiffeurEmail} onChange={e => setNewCoiffeurEmail(e.target.value)} className="w-full p-2 mb-2 border rounded" required />
                            <input type="password" placeholder="PIN (4 chiffres)" value={newCoiffeurPin} onChange={e => setNewCoiffeurPin(e.target.value)} maxLength={4} className="w-full p-2 mb-2 border rounded" required />
                            <button type="submit" className="bg-indigo-500 text-white px-3 py-1 rounded">Ajouter Coiffeur</button>
                        </form>
                    </div>

                    {/* Associes Management */}
                    <div className="p-4 bg-slate-50 rounded-lg">
                        <h4 className="font-semibold text-lg mb-2">Associés</h4>
                        <ul className="mb-4 space-y-1">
                             {data.users.find(u => u.id === salon.patronPrincipalId) && <li className="p-2 bg-white rounded shadow-sm">
                                {data.users.find(u => u.id === salon.patronPrincipalId)?.nom} (Principal)
                             </li>}
                            {associes.map(a => <li key={a.id} className="p-2 bg-white rounded shadow-sm">{a.nom}</li>)}
                        </ul>
                        <form onSubmit={handleAddAssocie} className="p-3 border-t">
                             <h5 className="font-semibold mb-2">Ajouter un associé</h5>
                             <select value={newAssociateId} onChange={e => setNewAssociateId(e.target.value)} className="w-full p-2 mb-2 border rounded" required>
                                <option value="">Choisir un patron</option>
                                {availablePatrons.map(p => <option key={p.id} value={p.id}>{p.nom}</option>)}
                             </select>
                            <button type="submit" className="bg-indigo-500 text-white px-3 py-1 rounded">Ajouter Associé</button>
                        </form>
                    </div>
                </div>
            </Card>
        </div>
    );
};


const SalonManagement: React.FC<{ mySalons: Salon[] }> = ({ mySalons }) => {
  const [isAddingSalon, setIsAddingSalon] = useState(false);
  const [managingSalon, setManagingSalon] = useState<Salon | null>(null);

  return (
    <>
      <Card>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-slate-800">Gestion des Salons</h3>
          <button onClick={() => setIsAddingSalon(true)} className="bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
            Ajouter un Salon
          </button>
        </div>
        <div className="space-y-3">
          {mySalons.map(salon => (
            <div key={salon.id} className="flex justify-between items-center p-3 bg-slate-100 rounded-lg">
              <div>
                <p className="font-semibold text-slate-700">{salon.nom}</p>
                <p className="text-sm text-slate-500">{salon.adresse}</p>
              </div>
              <button onClick={() => setManagingSalon(salon)} className="bg-white border border-slate-300 px-3 py-1 rounded-md text-sm font-semibold hover:bg-slate-50">
                Gérer
              </button>
            </div>
          ))}
        </div>
      </Card>
      {isAddingSalon && <AddSalonModal onClose={() => setIsAddingSalon(false)} />}
      {managingSalon && <SalonDetailModal salon={managingSalon} onClose={() => setManagingSalon(null)} />}
    </>
  );
};

export default SalonManagement;
