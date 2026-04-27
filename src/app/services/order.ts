import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OrderItem {
  id: number;
  articleCode: string;
  articleName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  valid: boolean;
}

export interface Order {
  id: number;
  reference: string;
  clientName: string;
  city: string;
  transportMode: string;
  status: string;
  totalAmount: number;
  createdBy: string;
  createdAt: string;
  items: OrderItem[];
  validatedBy: string;
  validatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private apiUrl = 'http://localhost:8080/api/orders';

  constructor(private http: HttpClient) {}

  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.apiUrl);
  }

  createOrder(order: any): Observable<Order> {
  return this.http.post<Order>(this.apiUrl, order);
}

validateOrder(id: number): Observable<Order> {
  return this.http.put<Order>(`${this.apiUrl}/${id}/validate`, {});
}

downloadDeliveryNote(id: number): Observable<Blob> {
  return this.http.get(`${this.apiUrl}/${id}/delivery-note`, {
    responseType: 'blob'
  });
}
}