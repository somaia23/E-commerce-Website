import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  apiUrl: string = '';
  constructor(public http: HttpClient) {
    this.apiUrl = 'https://iti-ecomm-server.fly.dev/products';
  }

  createProduct(product: any) {
    return this.http.post(this.apiUrl, product);
  }

  readAllProducts() {
    return this.http.get(this.apiUrl);
  }

  readProductById(id: any) {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  updateProduct(product: any, id: any) {
    return this.http.patch(`${this.apiUrl}/${id}`, product);
  }

  deleteProduct(id: any) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
