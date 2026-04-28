import * as XLSX from 'xlsx';
import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService, Order } from '../../services/order';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, Chart, registerables } from 'chart.js';

Chart.register(...registerables);
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, BaseChartDirective],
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
  cityChartData: ChartConfiguration<'bar'>['data'] = {
  labels: [],
  datasets: [{ data: [], label: 'Commandes par ville' }]
};

statusChartData: ChartConfiguration<'doughnut'>['data'] = {
  labels: [],
  datasets: [{ data: [] }]
};

cityChartOptions: ChartConfiguration<'bar'>['options'] = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      position: 'top'
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        stepSize: 1,
        precision: 0
      }
    }
  }
};

statusChartOptions: ChartConfiguration<'doughnut'>['options'] = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top'
    }
  }
};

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
        this.buildCharts();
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

buildCharts(): void {
  const cityMap = new Map<string, number>();
  const statusMap = new Map<string, number>();

  this.orders.forEach(order => {
    cityMap.set(order.city, (cityMap.get(order.city) || 0) + 1);
    statusMap.set(order.status, (statusMap.get(order.status) || 0) + 1);
  });

  this.cityChartData = {
    labels: Array.from(cityMap.keys()),
    datasets: [
      {
        data: Array.from(cityMap.values()),
        label: 'Commandes par ville'
      }
    ]
  };

  this.statusChartData = {
    labels: Array.from(statusMap.keys()),
    datasets: [
      {
        data: Array.from(statusMap.values())
      }
    ]
  };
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