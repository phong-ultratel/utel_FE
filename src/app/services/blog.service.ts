import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface PublicBlogPost {
  slug: string;
  title: string;
  summary?: string;
  content?: string;
  thumbnailUrl?: string;
  author?: string;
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

@Injectable({
  providedIn: 'root'
})
export class BlogService {
  private baseUrl = environment.apiBaseUrl + '/public/blog';

  constructor(private http: HttpClient) {}

  getPosts(page = 0, size = 9): Observable<PublicBlogPostPage> {
    const params = new HttpParams().set('page', String(page)).set('size', String(size));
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
