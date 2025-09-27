import React from 'react';
import { Vente, AppData, LineItemType, Role } from '../types';
import Card from './common/Card';

interface SalesListProps {
  sales: Vente[];
  appData: AppData;
  title: string;
  userRole: Role;
  onDelete?: (venteId: string) => void;
  onEdit?: (vente: Vente) => void;
  onSelect?: (vente: Vente) => void;
}

const isToday = (dateString: string) => {
  const date = new Date(dateString);
  const today = new Date();
  return date.getDate() === today.getDate() &&
         date.getMonth() === today.getMonth() &&
         date.getFullYear() === today.getFullYear();
};

const SalesList: React.FC<SalesListProps> = ({ sales, appData, title, userRole, onDelete, onEdit, onSelect }) => {
  const { employes, salons, prestations, produits } = appData;

  const getItemName = (item: Vente['items'][0]) => {
    if (item.type === LineItemType.Service) {
      return prestations.find(p => p.id === item.prestationId)?.nom || 'Service inconnu';
    }
    if (item.type === LineItemType.Produit) {
      return produits.find(p => p.id === item.produitId)?.nom || 'Produit inconnu';
    }
    return 'Pourboire';
  };
  
  const hasGel = (item: Vente['items'][0]): boolean => {
     if (item.type !== LineItemType.Service) return false;
     const prestation = prestations.find(p => p.id === item.prestationId);
     return prestation?.avecGel ?? false;
  }

  return (
    <Card>
      <h3 className="text-xl font-bold text-slate-800 mb-4">{title}</h3>
      <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
        {sales.length === 0 ? <p className="text-slate-500">Aucune vente à afficher.</p> :
        sales.map(vente => {
          const employe = employes.find(e => e.id === vente.saisiParEmployeId);
          const salon = salons.find(s => s.id === vente.salonId);
          const today = isToday(vente.date);
          
          return (
            <div 
              key={vente.id} 
              className={`p-4 rounded-lg border ${today ? 'bg-indigo-50 border-indigo-200' : 'bg-slate-50 border-slate-200'} ${onSelect ? 'cursor-pointer hover:shadow-md hover:border-indigo-300 transition' : ''}`}
              onClick={() => onSelect && onSelect(vente)}
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-bold text-slate-700">{salon?.nom}</p>
                  <p className="text-sm text-slate-500">
                    Par {employe?.nomAffichage || 'Inconnu'} - {new Date(vente.date).toLocaleString('fr-FR')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-slate-900">{vente.ca.toFixed(2)}€</p>
                  {vente.pourboires > 0 && 
                    <p className="text-sm font-semibold text-amber-600 flex items-center justify-end gap-1">
                      <span>🎁</span> {vente.pourboires.toFixed(2)}€
                    </p>
                  }
                </div>
              </div>
              <ul className="text-sm space-y-1">
                {vente.items.map(item => (
                  <li key={item.id} className="flex justify-between items-center text-slate-600">
                    <div className="flex items-center">
                       {item.type === LineItemType.Pourboire ? '🎁' : '✂️'}
                       <span className="ml-2">{getItemName(item)} x{item.quantite}</span>
                       {hasGel(item) && <span className="ml-2 text-xs font-bold text-white bg-cyan-500 px-2 py-0.5 rounded-full">Gel</span>}
                    </div>
                    <span>{item.total.toFixed(2)}€</span>
                  </li>
                ))}
              </ul>

               {(onDelete || (userRole === Role.Patron && onEdit)) && (
                <div className="mt-3 pt-3 border-t border-slate-200/80 flex justify-end gap-4">
                    {userRole === Role.Patron && onEdit && (
                        <button onClick={(e) => { e.stopPropagation(); onEdit(vente); }} className="text-sm font-semibold text-blue-600 hover:text-blue-800 transition">
                            Modifier
                        </button>
                    )}
                    {onDelete && (
                        <button onClick={(e) => { e.stopPropagation(); onDelete(vente.id); }} className="text-sm font-semibold text-red-600 hover:text-red-800 transition">
                            Supprimer
                        </button>
                    )}
                </div>
            )}
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export default SalesList;