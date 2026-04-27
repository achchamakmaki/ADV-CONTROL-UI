import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../services/order';
import { ProductService, Product } from '../../services/product';
import { ClientService, Client } from '../../services/client';

@Component({
  selector: 'app-order-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order-form.html',
  styleUrl: './order-form.css'
})
export class OrderForm {

  products: Product[] = [];
  selectedProductCode = '';
  clients: Client[] = [];
  selectedClientId: number | null = null;
  selectedClient: Client | null = null;

  order = {
    clientName: '',
    city: '',
    transportMode: 'M1',
    createdBy: 'Mohammed',
    items: [
      {
        articleCode: '',
        articleName: '',
        quantity: 1,
        unitPrice: 0
      }
    ]
  };

  constructor(
  private orderService: OrderService,
  private productService: ProductService,
  private cdr: ChangeDetectorRef,
  private clientService: ClientService
) {
  this.loadProducts();
  this.loadClients();
}

  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  onProductChange(): void {
    const product = this.products.find(p => p.code === this.selectedProductCode);

    if (product) {
      this.order.items[0].articleCode = product.code;
      this.order.items[0].articleName = product.name;
      this.order.items[0].unitPrice = product.price;
    }
  }

  loadClients(): void {
  this.clientService.getClients().subscribe({
    next: (data) => {
      this.clients = data;
      this.cdr.detectChanges();
    },
    error: (err) => console.error(err)
  });
}

onClientChange(): void {
  const client = this.clients.find(c => c.id === Number(this.selectedClientId));

  if (client) {
    this.selectedClient = client;
    this.order.clientName = client.raisonSociale;
    this.order.city = client.city;
  }
}

  saveOrder(): void {
    this.orderService.createOrder(this.order).subscribe({
      next: () => {
        alert('Commande créée avec succès');
        location.href = '/';
      },
      error: (err) => console.error(err)
    });
  }
}