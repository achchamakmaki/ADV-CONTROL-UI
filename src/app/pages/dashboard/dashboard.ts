import * as XLSX from 'xlsx';
import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService, Order } from '../../services/order';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {

  orders: Order[] = [];
  totalOrders = 0;
  enVerification = 0;
  preteSage = 0;
  totalAmount = 0;
  filteredOrders: Order[] = [];
  searchText = '';
  statusFilter = '';
  controlFilter = '';

  constructor(
    private orderService: OrderService,
    private cdr: ChangeDetectorRef,
    public authService: AuthService
  ) {
    this.loadOrders();
  }

  loadOrders(): void {
    this.orderService.getOrders().subscribe({
      next: (data) => {
        this.orders = data;
        this.applyFilters();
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

  applyFilters(): void {
  this.filteredOrders = this.orders.filter(order => {
    const matchSearch =
      order.reference.toLowerCase().includes(this.searchText.toLowerCase()) ||
      order.clientName.toLowerCase().includes(this.searchText.toLowerCase()) ||
      order.city.toLowerCase().includes(this.searchText.toLowerCase());

    const matchStatus =
      !this.statusFilter || order.status === this.statusFilter;

    const isHighAmount = order.totalAmount >= 100000;

    const matchControl =
      !this.controlFilter ||
      (this.controlFilter === 'HIGH_AMOUNT' && isHighAmount) ||
      (this.controlFilter === 'OK' && !isHighAmount);

    return matchSearch && matchStatus && matchControl;
  });
}

exportExcel(): void {
  const data = this.filteredOrders.map(order => ({
    Reference: order.reference,
    Client: order.clientName,
    Ville: order.city,
    Transport: order.transportMode,
    Status: order.status,
    Controle: order.totalAmount >= 100000 ? 'Montant élevé' : 'OK',
    Montant: order.totalAmount,
    ValideePar: order.validatedBy || '-',
    DateValidation: order.validatedAt || '-'
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Commandes');

  XLSX.writeFile(workbook, 'rapport-commandes-adv.xlsx');
}

downloadPdf(order: Order): void {
  this.orderService.downloadDeliveryNote(order.id).subscribe({
    next: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BL_${order.reference}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    },
    error: (err) => console.error(err)
  });
}
}