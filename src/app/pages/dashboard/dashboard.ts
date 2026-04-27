import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService, Order } from '../../services/order';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {

  orders: Order[] = [];
  totalOrders = 0;
  enVerification = 0;
  preteSage = 0;
  totalAmount = 0;

  constructor(
    private orderService: OrderService,
    private cdr: ChangeDetectorRef
  ) {
    this.loadOrders();
  }

  loadOrders(): void {
    this.orderService.getOrders().subscribe({
      next: (data) => {
        this.orders = data;
        this.totalOrders = data.length;
        this.enVerification = data.filter(o => o.status === 'EN_VERIFICATION').length;
        this.preteSage = data.filter(o => o.status === 'PRETE_SAGE').length;
        this.totalAmount = data.reduce((sum, o) => sum + Number(o.totalAmount), 0);
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  validateOrder(id: number): void {
    this.orderService.validateOrder(id).subscribe({
      next: () => {
        this.loadOrders();
      },
      error: (err) => console.error(err)
    });
  }
}