import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { BlogService, PublicBlogPost, getBlogPostCategoryLabel } from '../../services/blog.service';
import { SeoService } from '../../services/seo.service';

@Component({
  selector: 'app-blog-detail',
  templateUrl: './blog-detail.component.html',
  styleUrls: ['./blog-detail.component.scss']
})
export class BlogDetailComponent implements OnInit, OnDestroy {
  post: PublicBlogPost | null = null;
  related: PublicBlogPost[] = [];
  loading = true;
  notFound = false;
  contentHtml = '';

  private sub?: Subscription;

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
      this.applySeo(post);
      this.blogService.getRelated(post.slug, 3).subscribe(items => {
        this.related = items;
      });
    });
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
