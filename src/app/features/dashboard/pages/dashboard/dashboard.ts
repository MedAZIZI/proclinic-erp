import { Component, computed, signal } from '@angular/core';

type Role = 'admin' | 'doctor' | 'secretary' | 'accountant';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.html',
})
export class DashboardComponent {
  selectedRole = signal<Role>('admin');

  roles: { id: Role; name: string; label: string }[] = [
    { id: 'admin', name: 'Admin', label: 'Administrateur' },
    { id: 'doctor', name: 'Médecin', label: 'Médecin' },
    { id: 'secretary', name: 'Secrétaire', label: 'Secrétaire' },
    { id: 'accountant', name: 'Comptable', label: 'Comptable' }
  ];

  adminData = {
    stats: [
      { label: 'Revenus totaux', value: '2.4M DH', change: '+15.3%', icon: 'DH', color: 'bg-green-500/10 text-green-700' },
      { label: 'Lits occupés', value: '87/95', change: '91.6%', icon: 'Lit', color: 'bg-blue-500/10 text-blue-700' },
      { label: 'Activité mensuelle', value: '1,247', change: '+8.2%', icon: 'Stat', color: 'bg-purple-500/10 text-purple-700' },
      { label: 'Taux d\'occupation', value: '92%', change: '+2.1%', icon: '%', color: 'bg-orange-500/10 text-orange-700' }
    ],
    recentActivity: [
      { type: 'Admission', patient: 'Emma Dupont', time: '09:00', status: 'En cours' },
      { type: 'Sortie', patient: 'Lucas Martin', time: '11:30', status: 'Terminée' },
      { type: 'Consultation', patient: 'Nora Petit', time: '14:15', status: 'Planifiée' },
      { type: 'Intervention', patient: 'Mia Laurent', time: '16:00', status: 'Urgente' }
    ],
    alerts: [
      { message: 'Stock de médicaments faible', type: 'warning', time: '2h' },
      { message: 'Maintenance serveur programmée', type: 'info', time: '1j' },
      { message: 'Nouveau règlement CNSS', type: 'success', time: '3j' }
    ]
  };

  doctorData = {
    stats: [
      { label: 'Mes patients', value: '156', change: '+12', icon: 'Pat', color: 'bg-sky-500/10 text-sky-700' },
      { label: 'Hospitalisations', value: '8', change: '+2', icon: 'Hosp', color: 'bg-red-500/10 text-red-700' },
      { label: 'Consultations/jour', value: '24', change: '+4', icon: 'RDV', color: 'bg-emerald-500/10 text-emerald-700' },
      { label: 'Actes ce mois', value: '89', change: '+15%', icon: 'Acte', color: 'bg-violet-500/10 text-violet-700' }
    ],
    patients: [
      { name: 'Emma Dupont', condition: 'Hypertension', nextVisit: '2026-04-20', status: 'Suivi régulier' },
      { name: 'Lucas Martin', condition: 'Diabète', nextVisit: '2026-04-18', status: 'Contrôle mensuel' },
      { name: 'Nora Petit', condition: 'Cardiopathie', nextVisit: '2026-04-22', status: 'Hospitalisée' },
      { name: 'Mia Laurent', condition: 'Post-opératoire', nextVisit: '2026-04-25', status: 'Récupération' }
    ],
    recentActs: [
      { patient: 'Emma Dupont', act: 'Consultation cardiologie', time: '09:00', cost: '150 DH' },
      { patient: 'Lucas Martin', act: 'Bilan sanguin', time: '10:30', cost: '75 DH' },
      { patient: 'Nora Petit', act: 'Échographie', time: '11:15', cost: '200 DH' },
      { patient: 'Mia Laurent', act: 'Radio thorax', time: '14:00', cost: '120 DH' }
    ]
  };

  secretaryData = {
    stats: [
      { label: "Admissions aujourd'hui", value: '12', change: '+3', icon: 'Adm', color: 'bg-blue-500/10 text-blue-700' },
      { label: 'RDV en attente', value: '28', change: '+5', icon: 'RDV', color: 'bg-yellow-500/10 text-yellow-700' },
      { label: 'Patients actifs', value: '1,245', change: '+22', icon: 'Pat', color: 'bg-green-500/10 text-green-700' },
      { label: 'Tâches urgentes', value: '7', change: '-2', icon: 'Urg', color: 'bg-red-500/10 text-red-700' }
    ],
    admissions: [
      { patient: 'Emma Dupont', room: '201', doctor: 'Dr Martin', time: '09:00', status: 'En cours' },
      { patient: 'Lucas Martin', room: '305', doctor: 'Dr Laurent', time: '10:30', status: 'Préparation' },
      { patient: 'Nora Petit', room: 'ICU-2', doctor: 'Dr Bernard', time: '11:15', status: 'Urgent' },
      { patient: 'Mia Laurent', room: '401', doctor: 'Dr Petit', time: '14:00', status: 'Planifiée' }
    ],
    quickSearch: [
      { type: 'Patient', query: 'Dupont Emma', result: 'PAT-2026-001' },
      { type: 'Chambre', query: '201', result: 'Libre' },
      { type: 'Médecin', query: 'Dr Martin', result: 'Cardiologie' },
      { type: 'RDV', query: 'Aujourd\'hui 14h', result: '3 disponibles' }
    ]
  };

  accountantData = {
    stats: [
      { label: 'Factures en attente', value: '45', change: '+8', icon: 'Fac', color: 'bg-orange-500/10 text-orange-700' },
      { label: 'Paiements reçus', value: '892K DH', change: '+12.5%', icon: 'Pay', color: 'bg-green-500/10 text-green-700' },
      { label: 'Revenus mensuels', value: '2.4M DH', change: '+15.3%', icon: 'DH', color: 'bg-blue-500/10 text-blue-700' },
      { label: 'Impayés', value: '23K DH', change: '-5.2%', icon: 'Imp', color: 'bg-red-500/10 text-red-700' }
    ],
    invoices: [
      { number: 'FAC-2026-001', patient: 'Emma Dupont', amount: '2,450 DH', status: 'Payée', date: '2026-04-15' },
      { number: 'FAC-2026-002', patient: 'Lucas Martin', amount: '1,850 DH', status: 'En attente', date: '2026-04-14' },
      { number: 'FAC-2026-003', patient: 'Nora Petit', amount: '5,200 DH', status: 'Partiellement payée', date: '2026-04-13' },
      { number: 'FAC-2026-004', patient: 'Mia Laurent', amount: '890 DH', status: 'Impayée', date: '2026-04-12' }
    ],
    payments: [
      { method: 'Espèces', amount: '15,450 DH', count: 23, trend: '+8%' },
      { method: 'Carte bancaire', amount: '28,900 DH', count: 45, trend: '+12%' },
      { method: 'Virement', amount: '45,200 DH', count: 12, trend: '+5%' },
      { method: 'Chèque', amount: '12,300 DH', count: 8, trend: '-3%' }
    ]
  };

  currentData = computed<any>(() => {
    switch (this.selectedRole()) {
      case 'admin': return this.adminData;
      case 'doctor': return this.doctorData;
      case 'secretary': return this.secretaryData;
      case 'accountant': return this.accountantData;
    }
  });

  setRole(role: Role) {
    this.selectedRole.set(role);
  }

  getStatusColor(status: string) {
    switch (status) {
      case 'Payée':
      case 'Terminée':
      case 'Confirmé':
      case 'En cours':
        return 'bg-green-100 text-green-800';

      case 'En attente':
      case 'Préparation':
        return 'bg-yellow-100 text-yellow-800';

      case 'Urgent':
        return 'bg-red-100 text-red-800';

      default:
        return 'bg-slate-100 text-slate-800';
    }
  }
}
