
export enum Role {
  Patron = 'Patron',
  Coiffeur = 'Coiffeur',
}

export enum LineItemType {
  Service = 'Service',
  Produit = 'Produit',
  Pourboire = 'Pourboire',
}

export interface User {
  id: string;
  nom: string;
  email: string;
  role: Role;
  pin: string;
  salonPrincipalId?: string;
  statut: 'actif' | 'inactif';
}

export interface Salon {
  id: string;
  nom: string;
  adresse: string;
  patronPrincipalId: string;
}

export interface Association {
  id: string;
  salonId: string;
  patronId: string;
}

export interface Employe {
  id: string;
  userId: string;
  salonId: string;
  nomAffichage: string;
}

export interface Prestation {
  id: string;
  nom: string;
  prix: number;
  avecGel: boolean;
}

export interface Produit {
  id: string;
  nom: string;
  prix: number;
}

export interface VenteLineItem {
  id: string;
  venteId: string;
  type: LineItemType;
  prestationId?: string;
  produitId?: string;
  employeBeneficiaireId?: string; 
  quantite: number;
  prixUnitaire: number;
  total: number;
}

export interface Vente {
  id: string;
  salonId: string;
  saisiParEmployeId: string;
  date: string; // ISO string
  ca: number;
  pourboires: number;
  items: VenteLineItem[];
}

export interface AppData {
  users: User[];
  salons: Salon[];
  associations: Association[];
  employes: Employe[];
  prestations: Prestation[];
  produits: Produit[];
  ventes: Vente[];
}
