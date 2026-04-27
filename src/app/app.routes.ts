import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { OrderForm } from './pages/order-form/order-form';
import { Login } from './pages/login/login';
import { authGuard } from './guards/auth.guard';
import { Clients } from './pages/clients/clients';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: '', component: Dashboard, canActivate: [authGuard] },
  { path: 'new-order', component: OrderForm, canActivate: [authGuard] },
  { path: 'clients', component: Clients, canActivate: [authGuard] }
  
];