
import { AppData, Role, LineItemType } from '../types';

export const MOCK_DATA: AppData = {
  users: [
    { id: 'user-1', nom: 'Alice Martin', email: 'alice.martin@salon.com', role: Role.Patron, pin: '1234', statut: 'actif' },
    { id: 'user-2', nom: 'Bob Dupont', email: 'bob.dupont@salon.com', role: Role.Coiffeur, pin: '1111', salonPrincipalId: 'salon-1', statut: 'actif' },
    { id: 'user-3', nom: 'Carla Rossi', email: 'carla.rossi@salon.com', role: Role.Coiffeur, pin: '2222', salonPrincipalId: 'salon-1', statut: 'actif' },
    { id: 'user-4', nom: 'David Petit', email: 'david.petit@salon.com', role: Role.Patron, pin: '5678', statut: 'actif' },
    { id: 'user-5', nom: 'Eva Dubois', email: 'eva.dubois@salon.com', role: Role.Coiffeur, pin: '3333', salonPrincipalId: 'salon-2', statut: 'actif' },
  ],
  salons: [
    { id: 'salon-1', nom: 'Chic Coiffure', adresse: '123 Rue de la Beauté, Paris', patronPrincipalId: 'user-1' },
    { id: 'salon-2', nom: 'Style & Ciseaux', adresse: '45 Avenue du Style, Lyon', patronPrincipalId: 'user-4' },
    { id: 'salon-3', nom: 'Le Salon Partagé', adresse: '78 Boulevard des Artistes, Marseille', patronPrincipalId: 'user-1' },
  ],
  associations: [
    { id: 'assoc-1', salonId: 'salon-3', patronId: 'user-4' },
  ],
  employes: [
    { id: 'emp-1', userId: 'user-1', salonId: 'salon-1', nomAffichage: 'Alice M.' },
    { id: 'emp-2', userId: 'user-2', salonId: 'salon-1', nomAffichage: 'Bob D.' },
    { id: 'emp-3', userId: 'user-3', salonId: 'salon-1', nomAffichage: 'Carla R.' },
    { id: 'emp-4', userId: 'user-4', salonId: 'salon-2', nomAffichage: 'David P.' },
    { id: 'emp-5', userId: 'user-5', salonId: 'salon-2', nomAffichage: 'Eva D.' },
    { id: 'emp-6', userId: 'user-1', salonId: 'salon-3', nomAffichage: 'Alice M.' },
    { id: 'emp-7', userId: 'user-4', salonId: 'salon-3', nomAffichage: 'David P.' },
  ],
  prestations: [
    { id: 'presta-1', nom: 'Coupe Homme', prix: 25, avecGel: false },
    { id: 'presta-2', nom: 'Coupe Femme', prix: 45, avecGel: false },
    { id: 'presta-3', nom: 'Couleur', prix: 70, avecGel: false },
    { id: 'presta-4', nom: 'Mèches', prix: 90, avecGel: false },
    { id: 'presta-5', nom: 'Coiffure + Gel', prix: 30, avecGel: true },
  ],
  produits: [
    { id: 'prod-1', nom: 'Shampoing Kératine', prix: 18 },
    { id: 'prod-2', nom: 'Laque Fixation Forte', prix: 12 },
    { id: 'prod-3', nom: 'Gel Effet Mouillé', prix: 10 },
  ],
  ventes: [
    {
      id: 'vente-1',
      salonId: 'salon-1',
      saisiParEmployeId: 'emp-2',
      date: new Date().toISOString(),
      ca: 63,
      pourboires: 5,
      items: [
        { id: 'li-1', venteId: 'vente-1', type: LineItemType.Service, prestationId: 'presta-2', quantite: 1, prixUnitaire: 45, total: 45 },
        { id: 'li-2', venteId: 'vente-1', type: LineItemType.Produit, produitId: 'prod-1', quantite: 1, prixUnitaire: 18, total: 18 },
        { id: 'li-3', venteId: 'vente-1', type: LineItemType.Pourboire, employeBeneficiaireId: 'emp-2', quantite: 1, prixUnitaire: 5, total: 5 },
      ]
    },
    {
      id: 'vente-2',
      salonId: 'salon-1',
      saisiParEmployeId: 'emp-3',
      date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
      ca: 25,
      pourboires: 2,
      items: [
        { id: 'li-4', venteId: 'vente-2', type: LineItemType.Service, prestationId: 'presta-1', quantite: 1, prixUnitaire: 25, total: 25 },
        { id: 'li-5', venteId: 'vente-2', type: LineItemType.Pourboire, employeBeneficiaireId: 'emp-3', quantite: 1, prixUnitaire: 2, total: 2 },
      ]
    },
    {
      id: 'vente-3',
      salonId: 'salon-2',
      saisiParEmployeId: 'emp-5',
      date: new Date().toISOString(),
      ca: 80,
      pourboires: 10,
      items: [
        { id: 'li-6', venteId: 'vente-3', type: LineItemType.Service, prestationId: 'presta-3', quantite: 1, prixUnitaire: 70, total: 70 },
        { id: 'li-7', venteId: 'vente-3', type: LineItemType.Produit, produitId: 'prod-3', quantite: 1, prixUnitaire: 10, total: 10 },
        { id: 'li-8', venteId: 'vente-3', type: LineItemType.Pourboire, employeBeneficiaireId: 'emp-5', quantite: 1, prixUnitaire: 10, total: 10 },
      ]
    },
  ]
};
