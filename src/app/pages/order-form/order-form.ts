import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../services/order';

@Component({
  selector: 'app-order-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order-form.html',
  styleUrl: './order-form.css'
})
export class OrderForm {

  order = {
    clientName: '',
    city: '',
    transportMode: 'M1',
    createdBy: 'Mohammed',
    items: [
      {
        articleCode: 'BLCH8',
        articleName: 'Brique Rouge',
        quantity: 1,
        unitPrice: 1200
      }
    ]
  };

  constructor(private orderService: OrderService) {}

  saveOrder() {
    this.orderService.createOrder(this.order).subscribe({
      next: () => {
        alert('Commande créée avec succès');
        location.href = '/';
      },
      error: (err) => console.error(err)
    });
  }
}