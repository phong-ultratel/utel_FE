import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BlogService, BlogPostCategory, PublicBlogPost, getBlogPostCategoryLabel } from '../../services/blog.service';
import { SeoService } from '../../services/seo.service';

@Component({
  selector: 'app-blog-list',
  templateUrl: './blog-list.component.html',
  styleUrls: ['./blog-list.component.scss']
})
export class BlogListComponent implements OnInit {
  posts: PublicBlogPost[] = [];
  loading = true;
  page = 0;
  size = 9;
  total = 0;
  category: BlogPostCategory | null = null;

  constructor(
    private blogService: BlogService,
    private seo: SeoService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      const pageParam = Number(params.get('page') || '1');
      this.page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam - 1 : 0;
      const categoryParam = (params.get('category') || '').toUpperCase();
      this.category = categoryParam === 'GUIDE' || categoryParam === 'NEWS' ? categoryParam : null;
      this.load();
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.total / this.size));
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }
    const queryParams: { page?: number; category?: string } = {};
    if (page > 1) {
      queryParams.page = page;
    }
    if (this.category) {
      queryParams.category = this.category;
    }
    this.router.navigate(['/blog'], { queryParams });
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
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  private load(): void {
    this.loading = true;
    this.blogService.getPosts(this.page, this.size, this.category).subscribe(result => {
      this.posts = result.items || [];
      this.total = result.total || 0;
      this.loading = false;
      this.applySeo();
    });
  }

  private applySeo(): void {
    const pageLabel = this.page > 0 ? ` - Trang ${this.page + 1}` : '';
    const categoryLabel = this.category === 'GUIDE' ? 'Hướng dẫn' : this.category === 'NEWS' ? 'Tin tức' : '';
    const query: string[] = [];
    if (this.category) {
      query.push(`category=${this.category}`);
    }
    if (this.page > 0) {
      query.push(`page=${this.page + 1}`);
    }
    const canonicalPath = query.length > 0 ? `/blog?${query.join('&')}` : '/blog';
    this.seo.update({
      title: `${categoryLabel ? `Blog ${categoryLabel.toLowerCase()}` : 'Blog tin tức và hướng dẫn gói cước'}${pageLabel}`,
      description: 'Cập nhật tin tức, hướng dẫn đăng ký gói data và mẹo sử dụng dịch vụ viễn thông Ultratel.',
      canonicalPath,
      type: 'website',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Blog Ultratel',
          description: 'Tin tức và hướng dẫn gói cước Ultratel',
          url: this.seo.toAbsoluteUrl(canonicalPath)
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: this.seo.toAbsoluteUrl('/') },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: this.seo.toAbsoluteUrl('/blog') }
          ]
        }
      ]
    });
  }
}
