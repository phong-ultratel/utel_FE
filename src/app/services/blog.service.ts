import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export type BlogPostCategory = 'GUIDE' | 'NEWS';

export interface PublicBlogPost {
  slug: string;
  title: string;
  summary?: string;
  content?: string;
  thumbnailUrl?: string;
  author?: string;
  category?: BlogPostCategory | string;
  publishedAt?: string;
  updatedAt?: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface PublicBlogPostPage {
  items: PublicBlogPost[];
  total: number;
  page: number;
  size: number;
}

export function getBlogPostCategoryLabel(category?: string | null): string {
  switch (category) {
    case 'GUIDE':
      return 'Hướng dẫn';
    case 'NEWS':
      return 'Tin tức';
    default:
      return '';
  }
}

@Injectable({
  providedIn: 'root'
})
export class BlogService {
  private baseUrl = environment.apiBaseUrl + '/public/blog';

  constructor(private http: HttpClient) {}

  getPosts(page = 0, size = 9, category?: BlogPostCategory | string | null): Observable<PublicBlogPostPage> {
    let params = new HttpParams().set('page', String(page)).set('size', String(size));
    if (category) {
      params = params.set('category', category);
    }
    return this.http.get<PublicBlogPostPage>(this.baseUrl, { params }).pipe(
      catchError(() => of({ items: [], total: 0, page, size }))
    );
  }

  getPost(slug: string): Observable<PublicBlogPost | null> {
    return this.http.get<PublicBlogPost>(`${this.baseUrl}/${encodeURIComponent(slug)}`).pipe(
      catchError(() => of(null))
    );
  }

  getRelated(slug: string, size = 3): Observable<PublicBlogPost[]> {
    const params = new HttpParams().set('size', String(size));
    return this.http.get<PublicBlogPost[]>(`${this.baseUrl}/${encodeURIComponent(slug)}/related`, { params }).pipe(
      catchError(() => of([]))
    );
  }
}
