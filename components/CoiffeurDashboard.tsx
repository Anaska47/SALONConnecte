import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Vente } from '../types';
import Card from './common/Card';
import CustomBarChart from './common/Chart';
import NewSaleForm from './NewSaleForm';
import SalesList from './SalesList';
import SaleDetailModal from './SaleDetailModal';

const CoiffeurDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { data, deleteVente } = useData();
  const [isNewSaleFormOpen, setIsNewSaleFormOpen] = useState(false);
  const [viewingVente, setViewingVente] = useState<Vente | null>(null);

  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<string>('all');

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

  const { mySales, totalCA, totalPourboires } = useMemo(() => {
    if (!currentUser) return { mySales: [], totalCA: 0, totalPourboires: 0 };
    
    const employeInfo = data.employes.find(e => e.userId === currentUser.id);
    if (!employeInfo) return { mySales: [], totalCA: 0, totalPourboires: 0 };

    let filteredSales = data.ventes
      .filter(v => v.saisiParEmployeId === employeInfo.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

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

    const totalCA = filteredSales.reduce((sum, v) => sum + v.ca, 0);
    const totalPourboires = filteredSales.reduce((sum, v) => sum + v.pourboires, 0);

    return { mySales: filteredSales, totalCA, totalPourboires };
  }, [currentUser, data, startDate, endDate]);

  const dailyCAData = useMemo(() => {
    const dailyData: { [key: string]: number } = {};
    mySales.forEach(sale => {
      const date = new Date(sale.date).toLocaleDateString('fr-FR');
      if (!dailyData[date]) dailyData[date] = 0;
      dailyData[date] += sale.ca;
    });
    return Object.entries(dailyData)
      .map(([name, value]) => ({ name, value }))
      .reverse();
  }, [mySales]);

  const dailyTipsData = useMemo(() => {
    const dailyData: { [key: string]: number } = {};
    mySales.forEach(sale => {
      const date = new Date(sale.date).toLocaleDateString('fr-FR');
      if (!dailyData[date]) dailyData[date] = 0;
      dailyData[date] += sale.pourboires;
    });
     return Object.entries(dailyData)
      .map(([name, value]) => ({ name, value }))
      .reverse();
  }, [mySales]);

  const handleDeleteVente = (venteId: string) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette vente ? Cette action est irréversible.")) {
      deleteVente(venteId);
    }
  };

  const getFilterButtonClasses = (filterName: string) => {
    return `px-3 py-1 text-sm font-semibold rounded-full transition ${
        activeFilter === filterName
            ? 'bg-indigo-600 text-white shadow'
            : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
    }`;
  };


  if (!currentUser) return null;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Bonjour, {currentUser?.nom.split(' ')[0]} !</h1>
          <p className="text-slate-500">Voici votre résumé d'activité.</p>
        </div>
         <button onClick={() => setIsNewSaleFormOpen(true)} className="mt-4 sm:mt-0 w-full sm:w-auto flex items-center justify-center bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-700 transition duration-300 shadow-lg">
            <span className="text-2xl mr-2">+</span> Nouvelle Vente
        </button>
      </div>
      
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card>
          <h3 className="text-slate-500">Chiffre d'Affaires (période filtrée)</h3>
          <p className="text-4xl font-bold text-slate-800">{totalCA.toFixed(2)}€</p>
        </Card>
        <Card>
          <h3 className="text-slate-500">Pourboires (période filtrée)</h3>
          <p className="text-4xl font-bold text-amber-600">{totalPourboires.toFixed(2)}€</p>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 mb-6">
        <Card>
          <CustomBarChart data={dailyCAData} title="CA Journalier" dataKey="value" fillColor="#4f46e5" />
        </Card>
        <Card>
          <CustomBarChart data={dailyTipsData} title="Pourboires Journaliers" dataKey="value" fillColor="#f59e0b" />
        </Card>
      </div>
      
      {/* Recent Sales */}
      <SalesList 
        sales={mySales} 
        appData={data} 
        title="Mes Ventes" 
        userRole={currentUser.role}
        onDelete={handleDeleteVente}
        onSelect={setViewingVente}
      />

      {isNewSaleFormOpen && <NewSaleForm onClose={() => setIsNewSaleFormOpen(false)} />}
      {viewingVente && <SaleDetailModal vente={viewingVente} onClose={() => setViewingVente(null)} appData={data} />}
    </div>
  );
};

export default CoiffeurDashboard;