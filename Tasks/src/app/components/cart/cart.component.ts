import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CartService, CartItem } from '../../service/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  total: number = 0;

  constructor(private cartService: CartService) {}

  ngOnInit() {
    this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items;
      this.total = this.cartService.getCartTotal();
    });
  }

  updateQuantity(item: CartItem, newQuantity: number) {
    if (newQuantity >= 1 && newQuantity <= (item.stock || 99)) {
      this.cartService.updateQuantity(item.id, newQuantity);
    }
  }

  // Add method to check if quantity exceeds stock for a cart item
  isQuantityExceedingStock(item: CartItem): boolean {
    return item.quantity > (item.stock || 0);
  }

  removeFromCart(productId: number) {
    this.cartService.removeFromCart(productId);
  }

  clearCart() {
    this.cartService.clearCart();
  }

  getItemTotal(item: CartItem): number {
    return item.price * item.quantity;
  }
}

