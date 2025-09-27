import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { Prestation, Produit, VenteLineItem, LineItemType, Vente, AppData } from '../types';
import Card from './common/Card';

interface EditSaleFormProps {
  vente: Vente;
  onClose: () => void;
}

interface CartItem {
  id: string;
  type: LineItemType;
  name: string;
  prix: number;
  quantite: number;
  avecGel?: boolean;
}

const mapVenteItemsToCart = (items: VenteLineItem[], appData: AppData): [CartItem[], number] => {
  const cartItems: CartItem[] = [];
  let tip = 0;

  items.forEach(item => {
    if (item.type === LineItemType.Service) {
      const prestation = appData.prestations.find(p => p.id === item.prestationId);
      if (prestation) {
        cartItems.push({
          id: prestation.id,
          type: LineItemType.Service,
          name: prestation.nom,
          prix: prestation.prix,
          quantite: item.quantite,
          avecGel: prestation.avecGel,
        });
      }
    } else if (item.type === LineItemType.Produit) {
      const produit = appData.produits.find(p => p.id === item.produitId);
      if (produit) {
        cartItems.push({
          id: produit.id,
          type: LineItemType.Produit,
          name: produit.nom,
          prix: produit.prix,
          quantite: item.quantite,
        });
      }
    } else if (item.type === LineItemType.Pourboire) {
      tip += item.total;
    }
  });

  return [cartItems, tip];
};


const EditSaleForm: React.FC<EditSaleFormProps> = ({ vente, onClose }) => {
  const { data, updateVente } = useData();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [tipAmount, setTipAmount] = useState<number>(0);

  useEffect(() => {
    const [initialCart, initialTip] = mapVenteItemsToCart(vente.items, data);
    setCart(initialCart);
    setTipAmount(initialTip);
  }, [vente, data]);

  const handleAddItem = (item: Prestation | Produit, type: LineItemType.Service | LineItemType.Produit) => {
    const existingItem = cart.find(cartItem => cartItem.id === item.id && cartItem.type === type);
    if (existingItem) {
      setCart(cart.map(cartItem =>
        cartItem.id === item.id && cartItem.type === type
          ? { ...cartItem, quantite: cartItem.quantite + 1 }
          : cartItem
      ));
    } else {
      const newItem: CartItem = {
        id: item.id,
        type,
        name: item.nom,
        prix: item.prix,
        quantite: 1,
        avecGel: 'avecGel' in item ? item.avecGel : undefined
      };
      setCart([...cart, newItem]);
    }
  };

  const handleRemoveItem = (itemId: string, itemType: LineItemType) => {
    setCart(cart.filter(item => !(item.id === itemId && item.type === itemType)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 && tipAmount <= 0) {
      alert("La vente ne peut pas être vide.");
      return;
    }

    const lineItems: VenteLineItem[] = cart.map((item, index) => ({
      id: `li-edit-${Date.now()}-${index}`,
      venteId: vente.id,
      type: item.type,
      prestationId: item.type === LineItemType.Service ? item.id : undefined,
      produitId: item.type === LineItemType.Produit ? item.id : undefined,
      quantite: item.quantite,
      prixUnitaire: item.prix,
      total: item.prix * item.quantite
    }));
    
    const originalTipItem = vente.items.find(i => i.type === LineItemType.Pourboire);

    if (tipAmount > 0) {
      lineItems.push({
        id: `li-edit-${Date.now()}-tip`,
        venteId: vente.id,
        type: LineItemType.Pourboire,
        employeBeneficiaireId: originalTipItem?.employeBeneficiaireId || vente.saisiParEmployeId,
        quantite: 1,
        prixUnitaire: tipAmount,
        total: tipAmount
      });
    }

    const totalCA = lineItems
      .filter(item => item.type !== LineItemType.Pourboire)
      .reduce((sum, item) => sum + item.total, 0);

    const totalPourboires = lineItems
      .filter(item => item.type === LineItemType.Pourboire)
      .reduce((sum, item) => sum + item.total, 0);

    const updatedVente: Vente = {
      ...vente,
      ca: totalCA,
      pourboires: totalPourboires,
      items: lineItems
    };

    updateVente(updatedVente);
    onClose();
  };

  const subTotalCA = cart.reduce((sum, item) => sum + item.prix * item.quantite, 0);
  const total = subTotalCA + tipAmount;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
      <Card className="w-full max-w-2xl h-full max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-slate-800">Modifier la Vente</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 text-2xl">&times;</button>
        </div>

        <div className="flex-grow overflow-y-auto pr-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Items selection */}
              <div>
                <h3 className="text-lg font-semibold mb-2 text-slate-700">Prestations</h3>
                <div className="flex flex-col space-y-2">
                  {data.prestations.map(p => (
                    <button key={p.id} onClick={() => handleAddItem(p, LineItemType.Service)} className="text-left p-3 bg-slate-100 rounded-lg hover:bg-indigo-100 transition">
                      {p.nom} - {p.prix.toFixed(2)}€
                      {p.avecGel && <span className="ml-2 text-xs font-bold text-white bg-cyan-500 px-2 py-1 rounded-full">Gel</span>}
                    </button>
                  ))}
                </div>
                <h3 className="text-lg font-semibold mt-6 mb-2 text-slate-700">Produits</h3>
                <div className="flex flex-col space-y-2">
                  {data.produits.map(p => (
                    <button key={p.id} onClick={() => handleAddItem(p, LineItemType.Produit)} className="text-left p-3 bg-slate-100 rounded-lg hover:bg-indigo-100 transition">{p.nom} - {p.prix.toFixed(2)}€</button>
                  ))}
                </div>
              </div>

              {/* Cart */}
              <div>
                <h3 className="text-lg font-semibold mb-2 text-slate-700">Panier</h3>
                <div className="bg-slate-50 p-4 rounded-lg min-h-[200px]">
                  {cart.length === 0 ? <p className="text-slate-500 text-center">Le panier est vide.</p> :
                    cart.map(item => (
                      <div key={`${item.type}-${item.id}`} className="flex justify-between items-center mb-2">
                        <span className="flex-1">{item.name} x{item.quantite}</span>
                        <span className="font-semibold">{(item.prix * item.quantite).toFixed(2)}€</span>
                         <button onClick={() => handleRemoveItem(item.id, item.type)} className="ml-2 text-red-500 hover:text-red-700 text-xs">Retirer</button>
                      </div>
                    ))
                  }
                </div>
                <div className="mt-4">
                    <label className="font-semibold text-slate-700">Pourboire</label>
                    <div className="flex items-center">
                        <input type="number" value={tipAmount || ''} onChange={e => setTipAmount(parseFloat(e.target.value) || 0)} className="w-full p-2 border border-slate-300 rounded-lg" placeholder="0.00" />
                        <span className="ml-2 text-lg">€</span>
                    </div>
                </div>
              </div>
            </div>
        </div>

        <div className="mt-6 pt-4 border-t space-y-2">
            <div className="flex justify-between items-center text-lg text-slate-600">
                <span>Sous-total (CA)</span>
                <span className="font-semibold">{subTotalCA.toFixed(2)}€</span>
            </div>
            <div className="flex justify-between items-center text-lg text-slate-600">
                <span>Pourboire</span>
                <span className="font-semibold">{tipAmount.toFixed(2)}€</span>
            </div>
            <div className="border-t my-2"></div>
            <div className="flex justify-between items-center text-2xl font-bold text-slate-800">
                <span>Total</span>
                <span>{total.toFixed(2)}€</span>
            </div>
            <form onSubmit={handleSubmit} className="pt-4">
                <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition">
                Sauvegarder les modifications
                </button>
            </form>
        </div>
      </Card>
    </div>
  );
};

export default EditSaleForm;
