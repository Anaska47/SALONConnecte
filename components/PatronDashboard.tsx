import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Vente, Prestation, Produit } from '../types';
import Card from './common/Card';
import CustomBarChart from './common/Chart';
import SalesList from './SalesList';
import SalonManagement from './SalonManagement';
import EditSaleForm from './EditSaleForm';
import SaleDetailModal from './SaleDetailModal';

const ItemManagement: React.FC<{
  items: (Prestation | Produit)[];
  title: string;
  onAdd: (item: Omit<Prestation | Produit, 'id'>) => void;
  onUpdate: (item: Prestation | Produit) => void;
  onDelete: (id: string) => void;
  isPrestation: boolean;
}> = ({ items, title, onAdd, onUpdate, onDelete, isPrestation }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingItem, setEditingItem] = useState<Prestation | Produit | null>(null);

  const initialFormState = isPrestation ? { nom: '', prix: 0, avecGel: false } : { nom: '', prix: 0 };
  const [formState, setFormState] = useState(initialFormState);

  const handleEditClick = (item: Prestation | Produit) => {
    setEditingItem(item);
    setFormState({ nom: item.nom, prix: item.prix, ...(isPrestation && { avecGel: (item as Prestation).avecGel }) });
  };
  
  const handleCancel = () => {
    setIsAdding(false);
    setEditingItem(null);
    setFormState(initialFormState);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const itemData = { ...formState, prix: Number(formState.prix) };

    if (editingItem) {
      onUpdate({ ...editingItem, ...itemData });
    } else {
      onAdd(itemData);
    }
    handleCancel();
  };

  const renderForm = () => (
    <form onSubmit={handleSubmit} className="mt-4 p-4 bg-slate-100 rounded-lg">
      <h4 className="font-semibold mb-2">{editingItem ? 'Modifier' : 'Ajouter'} {title.slice(0, -1)}</h4>
      <input type="text" placeholder="Nom" value={formState.nom} onChange={e => setFormState({...formState, nom: e.target.value})} className="w-full p-2 mb-2 border rounded" required />
      <input type="number" placeholder="Prix" value={formState.prix} onChange={e => setFormState({...formState, prix: Number(e.target.value)})} className="w-full p-2 mb-2 border rounded" required />
      {isPrestation && (
        <label className="flex items-center">
          <input type="checkbox" checked={(formState as Prestation).avecGel} onChange={e => setFormState({...formState, avecGel: e.target.checked})} className="mr-2" />
          Avec Gel
        </label>
      )}
      <div className="flex justify-end gap-2 mt-2">
        <button type="button" onClick={handleCancel} className="bg-slate-300 px-3 py-1 rounded">Annuler</button>
        <button type="submit" className="bg-indigo-600 text-white px-3 py-1 rounded">Sauvegarder</button>
      </div>
    </form>
  );

  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-slate-800">{title}</h3>
        {!isAdding && !editingItem && <button onClick={() => setIsAdding(true)} className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-semibold text-sm">+</button>}
      </div>
      {(isAdding || editingItem) && renderForm()}
      <ul className="space-y-2 max-h-60 overflow-y-auto">
        {items.map(item => (
          <li key={item.id} className="flex justify-between items-center p-2 bg-slate-50 rounded">
            <div>
              {item.nom} {(isPrestation && (item as Prestation).avecGel) && <span className="text-xs text-cyan-600">(Gel)</span>} - <span className="font-semibold">{item.prix.toFixed(2)}€</span>
            </div>
            <div className="space-x-2">
              <button onClick={() => handleEditClick(item)} className="text-sm text-blue-600">✏️</button>
              <button onClick={() => onDelete(item.id)} className="text-sm text-red-600">🗑️</button>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
};


const PatronDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { data, addPrestation, updatePrestation, deletePrestation, addProduit, updateProduit, deleteProduit, deleteVente } = useData();
  const [activeView, setActiveView] = useState<'overview' | 'sales' | 'management'>('overview');
  
  // Global date filters
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  
  // Sales-specific filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSalonId, setSelectedSalonId] = useState<string>('all');
  
  // Sale editing/viewing state
  const [editingVente, setEditingVente] = useState<Vente | null>(null);
  const [viewingVente, setViewingVente] = useState<Vente | null>(null);

  const formatDate = (date: Date): string => date.toISOString().split('T')[0];

  const setDateFilterPreset = (preset: 'today' | 'week' | 'month') => {
      const today = new Date();
      setActiveFilter(preset);
      switch (preset) {
          case 'today':
              const todayStr = formatDate(today);
              setStartDate(todayStr);
              setEndDate(todayStr);
              break;
          case 'week':
              const dayOfWeek = today.getDay();
              const firstDayOfWeek = new Date(today.setDate(today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1)));
              const lastDayOfWeek = new Date(firstDayOfWeek);
              lastDayOfWeek.setDate(lastDayOfWeek.getDate() + 6);
              setStartDate(formatDate(firstDayOfWeek));
              setEndDate(formatDate(lastDayOfWeek));
              break;
          case 'month':
              const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
              const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
              setStartDate(formatDate(firstDayOfMonth));
              setEndDate(formatDate(lastDayOfMonth));
              break;
      }
  };

  const clearFilters = () => {
      setStartDate('');
      setEndDate('');
      setActiveFilter('all');
  };

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setStartDate(e.target.value);
      setActiveFilter(e.target.value && endDate ? 'custom' : activeFilter);
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setEndDate(e.target.value);
      setActiveFilter(startDate && e.target.value ? 'custom' : activeFilter);
  };

  const { mySalons, mySales } = useMemo(() => {
    if (!currentUser) return { mySalons: [], mySales: [] };

    const ownedSalonIds = data.salons
        .filter(s => s.patronPrincipalId === currentUser.id)
        .map(s => s.id);
    const associatedSalonIds = data.associations
        .filter(a => a.patronId === currentUser.id)
        .map(a => a.salonId);
    
    const mySalonIds = [...new Set([...ownedSalonIds, ...associatedSalonIds])];
    const mySalons = data.salons.filter(s => mySalonIds.includes(s.id));
    
    let filteredSales = data.ventes
        .filter(v => mySalonIds.includes(v.salonId))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Apply global date filter
    if (startDate && endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filteredSales = filteredSales.filter(sale => {
        const saleDate = new Date(sale.date);
        return saleDate >= start && saleDate <= end;
      });
    }

    // Apply sales-specific salon filter
    if (selectedSalonId !== 'all') {
      filteredSales = filteredSales.filter(sale => sale.salonId === selectedSalonId);
    }

    // Apply sales-specific search query filter
    if (searchQuery.trim() !== '') {
      const lowerCaseQuery = searchQuery.toLowerCase();
      filteredSales = filteredSales.filter(sale => {
        const employe = data.employes.find(e => e.id === sale.saisiParEmployeId);
        if (!employe) return false;
        const user = data.users.find(u => u.id === employe.userId);
        const employeName = user ? user.nom.toLowerCase() : employe.nomAffichage.toLowerCase();
        return employeName.includes(lowerCaseQuery);
      });
    }

    return { mySalons, mySales: filteredSales };
  }, [currentUser, data, startDate, endDate, selectedSalonId, searchQuery]);

  const handleDeleteVente = (venteId: string) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette vente ? Cette action est irréversible.")) {
        deleteVente(venteId);
    }
  };

  const handleEditVente = (vente: Vente) => {
      setEditingVente(vente);
  };

  const caBySalonData = useMemo(() => {
    const salonCA: { [key: string]: number } = {};
    mySalons.forEach(s => salonCA[s.nom] = 0);
    mySales.forEach(v => {
      const salon = mySalons.find(s => s.id === v.salonId);
      if (salon) salonCA[salon.nom] += v.ca;
    });
    return Object.entries(salonCA).map(([name, value]) => ({ name, value }));
  }, [mySalons, mySales]);

  const caByCoiffeurData = useMemo(() => {
    const coiffeurCA: { [key: string]: number } = {};
    mySales.forEach(v => {
      const employe = data.employes.find(e => e.id === v.saisiParEmployeId);
      if (employe) {
        if (!coiffeurCA[employe.nomAffichage]) {
          coiffeurCA[employe.nomAffichage] = 0;
        }
        coiffeurCA[employe.nomAffichage] += v.ca;
      }
    });
    return Object.entries(coiffeurCA).map(([name, value]) => ({ name, value }));
  }, [mySales, data.employes]);

  const tipsByCoiffeurData = useMemo(() => {
    const coiffeurTips: { [key: string]: number } = {};
    mySales.forEach(v => {
        v.items.forEach(item => {
            if (item.type === 'Pourboire' && item.employeBeneficiaireId) {
                const employe = data.employes.find(e => e.id === item.employeBeneficiaireId);
                if (employe) {
                    if (!coiffeurTips[employe.nomAffichage]) coiffeurTips[employe.nomAffichage] = 0;
                    coiffeurTips[employe.nomAffichage] += item.total;
                }
            }
        });
    });
    return Object.entries(coiffeurTips).map(([name, value]) => ({ name, value }));
  }, [mySales, data.employes]);
  
  const totalCA = mySales.reduce((acc, v) => acc + v.ca, 0);
  const totalTips = mySales.reduce((acc, v) => acc + v.pourboires, 0);

  const getNavButtonClasses = (viewName: 'overview' | 'sales' | 'management') => {
    return `py-2 px-4 font-semibold text-sm focus:outline-none transition-colors duration-200 ${
      activeView === viewName
        ? 'border-b-2 border-indigo-600 text-indigo-600'
        : 'text-slate-500 hover:text-slate-700 border-b-2 border-transparent'
    }`;
  };
  
  const getFilterButtonClasses = (filterName: string) => {
    return `px-3 py-1 text-sm font-semibold rounded-full transition ${
        activeFilter === filterName
            ? 'bg-indigo-600 text-white shadow'
            : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
    }`;
  };

  const renderContent = () => {
    if (!currentUser) return null;
    switch(activeView) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <h3 className="text-slate-500">CA Global (période filtrée)</h3>
                <p className="text-4xl font-bold text-slate-800">{totalCA.toFixed(2)}€</p>
              </Card>
              <Card>
                <h3 className="text-slate-500">Pourboires Totaux (période filtrée)</h3>
                <p className="text-4xl font-bold text-amber-600">{totalTips.toFixed(2)}€</p>
              </Card>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card>
                <CustomBarChart data={caBySalonData} title="CA par Salon" dataKey="value" fillColor="#4f46e5" />
              </Card>
              <Card>
                <CustomBarChart data={caByCoiffeurData} title="CA par Coiffeur" dataKey="value" fillColor="#818cf8" />
              </Card>
              <Card>
                <CustomBarChart data={tipsByCoiffeurData} title="Pourboires par Coiffeur" dataKey="value" fillColor="#f59e0b" />
              </Card>
            </div>
          </div>
        );
      case 'sales':
        return (
            <div className="space-y-6">
                <Card>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="search-coiffeur" className="block text-sm font-medium text-slate-700 mb-1">Rechercher par coiffeur</label>
                      <input
                        id="search-coiffeur"
                        type="text"
                        placeholder="Nom du coiffeur..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label htmlFor="filter-salon" className="block text-sm font-medium text-slate-700 mb-1">Filtrer par salon</label>
                      <select
                        id="filter-salon"
                        value={selectedSalonId}
                        onChange={(e) => setSelectedSalonId(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="all">Tous les salons</option>
                        {mySalons.map(salon => (
                          <option key={salon.id} value={salon.id}>{salon.nom}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </Card>
                <SalesList 
                    sales={mySales} 
                    appData={data} 
                    title="Liste des Ventes" 
                    userRole={currentUser.role}
                    onDelete={handleDeleteVente}
                    onEdit={handleEditVente}
                    onSelect={setViewingVente}
                />
            </div>
        );
      case 'management':
        return (
            <div className="space-y-6">
                <SalonManagement mySalons={mySalons} />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <ItemManagement 
                    items={data.prestations} 
                    title="Prestations"
                    onAdd={addPrestation as (item: Omit<Prestation, 'id'>) => void}
                    onUpdate={updatePrestation as (item: Prestation) => void}
                    onDelete={deletePrestation}
                    isPrestation={true}
                    />
                    <ItemManagement 
                    items={data.produits} 
                    title="Produits"
                    onAdd={addProduit as (item: Omit<Produit, 'id'>) => void}
                    onUpdate={updateProduit as (item: Produit) => void}
                    onDelete={deleteProduit}
                    isPrestation={false}
                    />
                </div>
            </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold text-slate-800 mb-4">Dashboard Patron</h1>

      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:flex-wrap gap-4">
          <span className="font-semibold text-slate-600">Filtrer par date :</span>
          <div className="flex items-center flex-wrap gap-2">
            <button onClick={() => setDateFilterPreset('today')} className={getFilterButtonClasses('today')}>Aujourd'hui</button>
            <button onClick={() => setDateFilterPreset('week')} className={getFilterButtonClasses('week')}>Cette semaine</button>
            <button onClick={() => setDateFilterPreset('month')} className={getFilterButtonClasses('month')}>Ce mois</button>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
              <input type="date" value={startDate} onChange={handleStartDateChange} className="p-1 border rounded-md text-sm" />
              <span className="text-slate-500">à</span>
              <input type="date" value={endDate} onChange={handleEndDateChange} className="p-1 border rounded-md text-sm" min={startDate}/>
          </div>
           <button onClick={clearFilters} className={getFilterButtonClasses('all')}>Toutes les dates</button>
        </div>
      </Card>
      
      <div className="border-b border-slate-200">
        <nav className="-mb-px flex space-x-6">
          <button className={getNavButtonClasses('overview')} onClick={() => setActiveView('overview')}>Vue d'ensemble</button>
          <button className={getNavButtonClasses('sales')} onClick={() => setActiveView('sales')}>Ventes</button>
          <button className={getNavButtonClasses('management')} onClick={() => setActiveView('management')}>Gestion</button>
        </nav>
      </div>

      <div className="mt-6">
        {renderContent()}
      </div>

      {editingVente && <EditSaleForm vente={editingVente} onClose={() => setEditingVente(null)} />}
      {viewingVente && <SaleDetailModal vente={viewingVente} onClose={() => setViewingVente(null)} appData={data} />}
    </div>
  );
};

export default PatronDashboard;