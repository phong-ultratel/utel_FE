import { Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

export interface SeoConfig {
  title: string;
  description: string;
  canonicalPath?: string;
  image?: string | null;
  type?: 'website' | 'article';
  robots?: string;
  publishedTime?: string | null;
  modifiedTime?: string | null;
  author?: string | null;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[] | null;
}

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  private readonly siteName = 'Ultratel';
  private readonly defaultImage = '/assets/images/logo-ultratel-header.png';
  private jsonLdEl: HTMLScriptElement | null = null;

  constructor(private title: Title, private meta: Meta) {}

  update(config: SeoConfig): void {
    const fullTitle = config.title.includes(this.siteName) ? config.title : `${config.title} | ${this.siteName}`;
    const description = (config.description || '').slice(0, 300);
    const canonical = this.buildCanonical(config.canonicalPath);
    const image = this.toAbsoluteUrl(config.image || this.defaultImage);
    const robots = config.robots || 'index,follow';
    const type = config.type || 'website';

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'robots', content: robots });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: type });
    this.meta.updateTag({ property: 'og:url', content: canonical });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ property: 'og:locale', content: 'vi_VN' });
    this.meta.updateTag({ property: 'og:site_name', content: this.siteName });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: fullTitle });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.meta.updateTag({ name: 'twitter:image', content: image });

    if (type === 'article') {
      if (config.publishedTime) {
        this.meta.updateTag({ property: 'article:published_time', content: config.publishedTime });
      }
      if (config.modifiedTime) {
        this.meta.updateTag({ property: 'article:modified_time', content: config.modifiedTime });
      }
      if (config.author) {
        this.meta.updateTag({ property: 'article:author', content: config.author });
      }
    }

    this.setCanonical(canonical);
    this.setJsonLd(config.jsonLd || null);
  }

  setHome(): void {
    this.update({
      title: 'Ultratel - Gói Data Di Động',
      description: 'Đăng ký gói data di động Viettel, Mobifone, Vinaphone với nhiều ưu đãi hấp dẫn. Tốc độ cao, giá cả hợp lý.',
      canonicalPath: '/',
      type: 'website',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Ultratel',
        url: this.origin(),
        logo: this.toAbsoluteUrl(this.defaultImage)
      }
    });
  }

  origin(): string {
    return typeof window !== 'undefined' ? window.location.origin : 'https://ultratel.vn';
  }

  toAbsoluteUrl(url: string): string {
    if (!url) {
      return this.origin();
    }
    if (/^https?:\/\//i.test(url)) {
      return url;
    }
    return `${this.origin()}${url.startsWith('/') ? url : '/' + url}`;
  }

  private buildCanonical(path?: string): string {
    const normalized = !path || path === '/' ? '/' : path.startsWith('/') ? path : `/${path}`;
    return `${this.origin()}${normalized === '/' ? '/' : normalized}`;
  }

  private setCanonical(url: string): void {
    let link = document.querySelector("link[rel='canonical']") as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setJsonLd(data: Record<string, unknown> | Record<string, unknown>[] | null): void {
    if (this.jsonLdEl) {
      this.jsonLdEl.remove();
      this.jsonLdEl = null;
    }
    if (!data) {
      return;
    }
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(data);
    document.head.appendChild(script);
    this.jsonLdEl = script;
  }
}
