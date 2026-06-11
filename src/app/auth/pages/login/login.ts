import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule
  ],
  templateUrl: './login.html'
})
export class LoginComponent {

  username = '';
  password = '';

  loading = false;
  error = '';

  coverImage =
    'https://images.unsplash.com/photo-1584982751601-97dcc096659c?q=80&w=1600&auto=format&fit=crop';

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  handleSubmit(event: Event) {

    event.preventDefault();

    this.loading = true;
    this.error = '';

    this.auth.login(this.username, this.password)
      .subscribe({

        next: (res: any) => {

          localStorage.setItem('token', res.token);

          this.router.navigate(['/dashboard']);

          this.loading = false;
        },

        error: () => {

          this.error = 'Email ou mot de passe incorrect';

          this.loading = false;
        }
      });
  }
}
