import { AfterViewChecked, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { BlogService, PublicBlogPost, getBlogPostCategoryLabel } from '../../services/blog.service';
import { SeoService } from '../../services/seo.service';

@Component({
  selector: 'app-blog-detail',
  templateUrl: './blog-detail.component.html',
  styleUrls: ['./blog-detail.component.scss']
})
export class BlogDetailComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('articleContent') articleContent?: ElementRef<HTMLElement>;

  post: PublicBlogPost | null = null;
  related: PublicBlogPost[] = [];
  loading = true;
  notFound = false;
  contentHtml = '';

  private sub?: Subscription;
  private embedsEnhanced = false;

  constructor(
    private route: ActivatedRoute,
    private blogService: BlogService,
    private seo: SeoService
  ) {}

  ngOnInit(): void {
    this.sub = this.route.paramMap.subscribe(params => {
      const slug = params.get('slug') || '';
      this.load(slug);
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  ngAfterViewChecked(): void {
    this.enhanceYoutubeEmbeds();
  }

  categoryLabel(category?: string): string {
    return getBlogPostCategoryLabel(category);
  }

  formatDate(value?: string): string {
    if (!value) {
      return '';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: 'long', year: 'numeric' });
  }

  private load(slug: string): void {
    this.loading = true;
    this.notFound = false;
    this.post = null;
    this.related = [];
    this.contentHtml = '';
    this.embedsEnhanced = false;
    this.blogService.getPost(slug).subscribe(post => {
      this.loading = false;
      if (!post) {
        this.notFound = true;
        this.seo.update({
          title: 'Không tìm thấy bài viết',
          description: 'Bài viết không tồn tại hoặc chưa được xuất bản.',
          canonicalPath: `/blog/${slug}`,
          robots: 'noindex,follow'
        });
        return;
      }
      this.post = post;
      this.contentHtml = post.content || '';
      this.embedsEnhanced = false;
      this.applySeo(post);
      this.blogService.getRelated(post.slug, 3).subscribe(items => {
        this.related = items;
      });
    });
  }

  private enhanceYoutubeEmbeds(): void {
    const host = this.articleContent?.nativeElement;
    if (!host || this.embedsEnhanced || !this.contentHtml) {
      return;
    }
    const figures = Array.from(host.querySelectorAll('figure.blog-video--youtube'));
    figures.forEach(figure => {
      if (figure.querySelector('iframe')) {
        return;
      }
      const anchor = figure.querySelector('a');
      const videoId = this.extractYoutubeId(anchor?.getAttribute('href') || figure.textContent || '');
      if (!videoId) {
        return;
      }
      const iframe = document.createElement('iframe');
      iframe.setAttribute('src', `https://www.youtube-nocookie.com/embed/${videoId}`);
      iframe.setAttribute('title', 'Video YouTube');
      iframe.setAttribute('allowfullscreen', 'true');
      iframe.setAttribute('loading', 'lazy');
      figure.insertBefore(iframe, figure.firstChild);
    });
    this.embedsEnhanced = true;
  }

  private extractYoutubeId(value: string): string | null {
    const match = value.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return match ? match[1] : null;
  }

  private applySeo(post: PublicBlogPost): void {
    const path = `/blog/${post.slug}`;
    const url = this.seo.toAbsoluteUrl(path);
    const title = post.seoTitle || post.title;
    const description = post.seoDescription || post.summary || post.title;
    const image = post.thumbnailUrl || undefined;

    this.seo.update({
      title,
      description,
      canonicalPath: path,
      image,
      type: 'article',
      publishedTime: post.publishedAt || null,
      modifiedTime: post.updatedAt || post.publishedAt || null,
      author: post.author || 'Ultratel',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description,
          image: image ? this.seo.toAbsoluteUrl(image) : undefined,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt || post.publishedAt,
          author: {
            '@type': 'Person',
            name: post.author || 'Ultratel'
          },
          publisher: {
            '@type': 'Organization',
            name: 'Ultratel',
            logo: {
              '@type': 'ImageObject',
              url: this.seo.toAbsoluteUrl('/assets/images/logo-ultratel-header.png')
            }
          },
          mainEntityOfPage: url,
          url
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: this.seo.toAbsoluteUrl('/') },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: this.seo.toAbsoluteUrl('/blog') },
            { '@type': 'ListItem', position: 3, name: post.title, item: url }
          ]
        }
      ]
    });
  }
}
