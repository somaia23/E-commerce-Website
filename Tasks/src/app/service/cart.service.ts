import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

export interface CartItem {
  id: number;
  title: string;
  price: number;
  quantity: number;
  thumbnail: string;
  category?: string;
  stock?: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItems = new BehaviorSubject<CartItem[]>([]);
  cartItems$ = this.cartItems.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    // Initialize with empty cart, load from storage later
    this.cartItems.next([]);
    
    // Load cart from localStorage after a brief delay to ensure browser environment
    setTimeout(() => {
      this.loadCartFromStorage();
    }, 0);
  }

  addToCart(product: any, quantity: number = 1) {
    const currentItems = this.cartItems.value;
    const existingItem = currentItems.find(item => item.id === product.id);

    if (existingItem) {
      // Update quantity if item already exists, but don't exceed stock
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity <= (product.stock || 99)) {
        existingItem.quantity = newQuantity;
        existingItem.stock = product.stock; // Update stock information
        this.updateCart([...currentItems]);
      }
    } else {
      // Add new item
      const newItem: CartItem = {
        id: product.id,
        title: product.title,
        price: product.price,
        quantity: quantity,
        thumbnail: product.thumbnail,
        category: product.category,
        stock: product.stock
      };
      this.updateCart([...currentItems, newItem]);
    }
  }

  removeFromCart(productId: number) {
    const currentItems = this.cartItems.value;
    const updatedItems = currentItems.filter(item => item.id !== productId);
    this.updateCart(updatedItems);
  }

  updateQuantity(productId: number, quantity: number) {
    const currentItems = this.cartItems.value;
    const updatedItems = currentItems.map(item => 
      item.id === productId ? { ...item, quantity } : item
    );
    this.updateCart(updatedItems);
  }

  getCartTotal(): number {
    return this.cartItems.value.reduce((total, item) => 
      total + (item.price * item.quantity), 0
    );
  }

  getCartItemCount(): number {
    return this.cartItems.value.reduce((count, item) => 
      count + item.quantity, 0
    );
  }

  clearCart() {
    this.updateCart([]);
  }

  private updateCart(items: CartItem[]) {
    this.cartItems.next(items);
    this.saveCartToStorage(items);
  }

  private saveCartToStorage(items: CartItem[]) {
    try {
      if (isPlatformBrowser(this.platformId) && typeof localStorage !== 'undefined') {
        localStorage.setItem('cart', JSON.stringify(items));
      }
    } catch (error) {
      console.warn('Could not save cart to localStorage:', error);
    }
  }

  private loadCartFromStorage() {
    try {
      if (isPlatformBrowser(this.platformId) && typeof localStorage !== 'undefined') {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
          const items = JSON.parse(savedCart);
          this.cartItems.next(items);
        }
      }
    } catch (error) {
      console.warn('Could not load cart from localStorage:', error);
      this.cartItems.next([]);
    }
  }
}
