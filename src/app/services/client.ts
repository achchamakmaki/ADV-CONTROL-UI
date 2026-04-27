import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Client {
  id: number;
  raisonSociale: string;
  ice: string;
  rc: string;
  ifNumber: string;
  cnss: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  active: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ClientService {

  private apiUrl = 'http://localhost:8080/api/clients';

  constructor(private http: HttpClient) {}

  getClients(): Observable<Client[]> {
    return this.http.get<Client[]>(this.apiUrl);
  }

createClient(client: any): Observable<Client> {
  return this.http.post<Client>(this.apiUrl, client);
}

updateClient(id: number, client: any): Observable<Client> {
  return this.http.put<Client>(`${this.apiUrl}/${id}`, client);
}

deleteClient(id: number): Observable<void> {
  return this.http.delete<void>(`${this.apiUrl}/${id}`);
}

}