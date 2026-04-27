import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientService, Client } from '../../services/client';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clients.html',
  styleUrl: './clients.css'
})
export class Clients {

  clients: Client[] = [];

  client: any = this.emptyClient();

  editMode = false;

  constructor(
    private clientService: ClientService,
    private cdr: ChangeDetectorRef
  ) {
    this.loadClients();
  }

  emptyClient() {
    return {
      id: null,
      raisonSociale: '',
      ice: '',
      rc: '',
      ifNumber: '',
      cnss: '',
      email: '',
      phone: '',
      city: '',
      address: ''
    };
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

  saveClient(): void {
    if (this.editMode) {
      this.clientService.updateClient(this.client.id, this.client).subscribe({
        next: () => this.resetForm(),
        error: (err) => console.error(err)
      });
    } else {
      this.clientService.createClient(this.client).subscribe({
        next: () => this.resetForm(),
        error: (err) => console.error(err)
      });
    }
  }

  editClient(client: Client): void {
    this.client = { ...client };
    this.editMode = true;
  }

deleteClient(id: number): void {
  if (confirm('Supprimer ce client ?')) {
    this.clientService.deleteClient(id).subscribe({
      next: () => {
        alert('Client supprimé');
        this.loadClients();
      },
      error: (err) => {
        console.error('Erreur suppression client', err);
        alert('Erreur suppression client');
      }
    });
  }
}

  resetForm(): void {
    this.client = this.emptyClient();
    this.editMode = false;
    this.loadClients();
  }
}