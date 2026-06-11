import { Component } from '@angular/core';
import { RouterLink, Router, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html'
})
export class SidebarComponent {

  isCollapsed = false;


  isSettingsOpen = false;

  constructor(private router: Router) { }

  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }
  toggleSettings() {
    this.isSettingsOpen = !this.isSettingsOpen;
  }

  navItems = [
    {
      label: 'Dashboard',
      href: '/dashboard',
      description: 'Vue globale & Statistiques',
      icon: 'home'
    },
    {
      label: 'Patients',
      href: '/patients',
      description: 'Module de base',
      icon: 'users'
    },
    {
      label: 'Hospitalisations',
      href: '/hospitalizations',
      description: 'Cœur du système',
      icon: 'file'
    }
  ];

  settingsItems = [
    { label: 'Actes', href: '/settings/acts', icon: 'settings' },
    { label: 'Staff', href: '/settings/staff', icon: 'user' },
    { label: 'Chambres', href: '/settings/rooms', icon: 'building' },
    // { label: 'Produits', href: '/settings/products', icon: 'file' },
    { label: 'Services', href: '/settings/services', icon: 'file' },
    { label: 'Professions', href: '/settings/professions', icon: 'user' },
    { label: 'Villes', href: '/settings/cities', icon: 'home' },
    { label: 'Assurances', href: '/settings/insurances', icon: 'credit' }
  ];

  getIcon(icon: string) {
    const icons: any = {
      home: '🏠',
      users: '👥',
      file: '📋',
      calendar: '📅',
      credit: '💳',
      user: '👤',
      building: '🏢',
      chart: '📊',
      settings: '⚙️'
    };

    return icons[icon] || '•';
  }
}
