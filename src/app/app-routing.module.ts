import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DataPackagesComponent } from './components/data-packages/data-packages.component';
import { PaymentResultComponent } from './components/payment-result/payment-result.component';
import { BlogListComponent } from './components/blog-list/blog-list.component';
import { BlogDetailComponent } from './components/blog-detail/blog-detail.component';
import { SupportComponent } from './components/support/support.component';

const routes: Routes = [
  { path: '', component: DataPackagesComponent },
  { path: 'blog', component: BlogListComponent },
  { path: 'blog/:slug', component: BlogDetailComponent },
  { path: 'ho-tro', component: SupportComponent },
  { path: 'payment-result', component: PaymentResultComponent },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'top' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
