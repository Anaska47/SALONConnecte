import React from 'react';
import { Vente, AppData, LineItemType } from '../types';
import Card from './common/Card';

interface SaleDetailModalProps {
  vente: Vente;
  appData: AppData;
  onClose: () => void;
}

const SaleDetailModal: React.FC<SaleDetailModalProps> = ({ vente, appData, onClose }) => {
  const { employes, salons, prestations, produits, users } = appData;

  const employe = employes.find(e => e.id === vente.saisiParEmployeId);
  const user = users.find(u => u.id === employe?.userId);
  const salon = salons.find(s => s.id === vente.salonId);

  const getItemInfo = (item: Vente['items'][0]) => {
    let name = 'Inconnu';
    let hasGel = false;
    let icon = '🛒';

    if (item.type === LineItemType.Service) {
      const prestation = prestations.find(p => p.id === item.prestationId);
      name = prestation?.nom || 'Service inconnu';
      hasGel = prestation?.avecGel ?? false;
      icon = '✂️';
    } else if (item.type === LineItemType.Produit) {
      name = produits.find(p => p.id === item.produitId)?.nom || 'Produit inconnu';
      icon = '🧴';
    } else if (item.type === LineItemType.Pourboire) {
      name = 'Pourboire';
      icon = '🎁';
    }
    return { name, hasGel, icon };
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
      <Card className="w-full max-w-lg h-full max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-4 pb-4 border-b">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Détail de la Vente</h2>
            <p className="text-xs text-slate-400">ID: {vente.id}</p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 text-3xl font-light">&times;</button>
        </div>

        <div className="flex-grow overflow-y-auto pr-2 space-y-4">
          {/* Main Info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-slate-50 p-3 rounded-lg">
                <p className="font-semibold text-slate-500">Salon</p>
                <p className="text-slate-800 text-base">{salon?.nom}</p>
            </div>
             <div className="bg-slate-50 p-3 rounded-lg">
                <p className="font-semibold text-slate-500">Coiffeur</p>
                <p className="text-slate-800 text-base">{user?.nom || employe?.nomAffichage}</p>
            </div>
             <div className="bg-slate-50 p-3 rounded-lg col-span-2">
                <p className="font-semibold text-slate-500">Date & Heure</p>
                <p className="text-slate-800 text-base">{new Date(vente.date).toLocaleString('fr-FR')}</p>
            </div>
          </div>
          
          {/* Items List */}
          <div>
            <h3 className="text-lg font-semibold text-slate-700 mb-2">Articles</h3>
            <div className="space-y-2">
              {vente.items.map(item => {
                const { name, hasGel, icon } = getItemInfo(item);
                return (
                  <div key={item.id} className="flex items-center p-3 bg-white rounded-md border">
                    <span className="text-xl mr-3">{icon}</span>
                    <div className="flex-grow">
                      <p className="font-medium text-slate-700">{name}</p>
                       <p className="text-xs text-slate-500">
                        {item.quantite} x {item.prixUnitaire.toFixed(2)}€
                        {hasGel && <span className="ml-2 text-xs font-bold text-white bg-cyan-500 px-2 py-0.5 rounded-full">Gel</span>}
                       </p>
                    </div>
                    <p className="font-semibold text-slate-800">{item.total.toFixed(2)}€</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Totals */}
        <div className="mt-4 pt-4 border-t space-y-2">
          <div className="flex justify-between items-center text-slate-600">
            <span>Sous-total (CA)</span>
            <span className="font-semibold">{vente.ca.toFixed(2)}€</span>
          </div>
          <div className="flex justify-between items-center text-amber-600">
            <span>Total Pourboires</span>
            <span className="font-semibold">{vente.pourboires.toFixed(2)}€</span>
          </div>
          <div className="border-t my-2"></div>
          <div className="flex justify-between items-center text-xl font-bold text-slate-800">
            <span>Total Général</span>
            <span>{(vente.ca + vente.pourboires).toFixed(2)}€</span>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SaleDetailModal;