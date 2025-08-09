import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { ProductComponent } from './components/product/product.component';
import { NotFoundComponent } from './components/not-found/not-found.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { ProductDetailsComponent } from './components/product-details/product-details.component';

export const routes: Routes = [
  { path: 'home', component: HomeComponent },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'product', component: ProductComponent },
  { path: 'admin', component: AdminDashboardComponent },
  { path: 'admin/:id', component: AdminDashboardComponent },
    { path: 'product/:id', component: ProductDetailsComponent },
  { path: '**', component: NotFoundComponent },
];
