import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { OrderForm } from './pages/order-form/order-form';

export const routes: Routes = [
  { path: '', component: Dashboard },
  { path: 'new-order', component: OrderForm }
];