import React, { createContext, useState, useContext, ReactNode } from 'react';
import { AppData, Prestation, Produit, Vente, Salon, User, Employe, Association, Role } from '../types';
import { MOCK_DATA } from '../services/mockData';

interface DataContextType {
  data: AppData;
  addVente: (vente: Omit<Vente, 'id'>) => void;
  updateVente: (vente: Vente) => void;
  deleteVente: (venteId: string) => void;
  addPrestation: (prestation: Omit<Prestation, 'id'>) => void;
  updatePrestation: (prestation: Prestation) => void;
  deletePrestation: (prestationId: string) => void;
  addProduit: (produit: Omit<Produit, 'id'>) => void;
  updateProduit: (produit: Produit) => void;
  deleteProduit: (produitId: string) => void;
  addSalon: (salon: Omit<Salon, 'id'>) => void;
  addUser: (user: Omit<User, 'id' | 'statut' | 'role'> & {pin: string, role?: Role}) => User;
  addEmploye: (employe: Omit<Employe, 'id'>) => void;
  addAssociation: (association: Omit<Association, 'id'>) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [data, setData] = useState<AppData>(MOCK_DATA);

  const addVente = (newVenteData: Omit<Vente, 'id'>) => {
    const newVente: Vente = {
      ...newVenteData,
      id: `vente-${Date.now()}`,
    };
    setData(prevData => ({
      ...prevData,
      ventes: [newVente, ...prevData.ventes],
    }));
  };

  const updateVente = (updatedVente: Vente) => {
    setData(prevData => ({
      ...prevData,
      ventes: prevData.ventes.map(v => v.id === updatedVente.id ? updatedVente : v),
    }));
  };

  const deleteVente = (venteId: string) => {
    setData(prevData => ({
      ...prevData,
      ventes: prevData.ventes.filter(v => v.id !== venteId),
    }));
  };

  const addPrestation = (prestation: Omit<Prestation, 'id'>) => {
    const newPrestation: Prestation = { ...prestation, id: `presta-${Date.now()}` };
    setData(prevData => ({ ...prevData, prestations: [...prevData.prestations, newPrestation] }));
  };

  const updatePrestation = (updatedPrestation: Prestation) => {
    setData(prevData => ({
      ...prevData,
      prestations: prevData.prestations.map(p => p.id === updatedPrestation.id ? updatedPrestation : p),
    }));
  };

  const deletePrestation = (prestationId: string) => {
    setData(prevData => ({
      ...prevData,
      prestations: prevData.prestations.filter(p => p.id !== prestationId),
    }));
  };
  
  const addProduit = (produit: Omit<Produit, 'id'>) => {
    const newProduit: Produit = { ...produit, id: `prod-${Date.now()}` };
     setData(prevData => ({ ...prevData, produits: [...prevData.produits, newProduit] }));
  };

  const updateProduit = (updatedProduit: Produit) => {
    setData(prevData => ({
      ...prevData,
      produits: prevData.produits.map(p => p.id === updatedProduit.id ? updatedProduit : p),
    }));
  };

  const deleteProduit = (produitId: string) => {
     setData(prevData => ({
      ...prevData,
      produits: prevData.produits.filter(p => p.id !== produitId),
    }));
  };

  const addSalon = (salon: Omit<Salon, 'id'>) => {
    const newSalon: Salon = { ...salon, id: `salon-${Date.now()}` };
    setData(prevData => ({ ...prevData, salons: [...prevData.salons, newSalon] }));
  };

  const addUser = (userData: Omit<User, 'id' | 'statut' | 'role'> & {pin: string, role?: Role}) => {
    const newUser: User = {
        ...userData,
        id: `user-${Date.now()}`,
        statut: 'actif',
        role: userData.role || Role.Coiffeur, // Default to Coiffeur
    };
    setData(prevData => ({...prevData, users: [...prevData.users, newUser]}));
    return newUser;
  };

  const addEmploye = (employe: Omit<Employe, 'id'>) => {
      const newEmploye: Employe = { ...employe, id: `emp-${Date.now()}`};
      setData(prevData => ({...prevData, employes: [...prevData.employes, newEmploye]}));
  };
  
  const addAssociation = (association: Omit<Association, 'id'>) => {
      const newAssociation: Association = { ...association, id: `assoc-${Date.now()}`};
      setData(prevData => ({...prevData, associations: [...prevData.associations, newAssociation]}));
  };


  return (
    <DataContext.Provider value={{ 
        data, addVente, updateVente, deleteVente,
        addPrestation, updatePrestation, deletePrestation, 
        addProduit, updateProduit, deleteProduit,
        addSalon, addUser, addEmploye, addAssociation
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};