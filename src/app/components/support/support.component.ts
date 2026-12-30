import { Component, OnInit } from '@angular/core';
import { BlogService, PublicBlogPost } from '../../services/blog.service';
import { LookupStateService } from '../../services/lookup-state.service';
import { SeoService } from '../../services/seo.service';
import { TermsPoliciesService } from '../../services/terms-policies.service';
import { CustomerComplaintDefaults } from '../customer-complaint-modal/customer-complaint-modal.component';

@Component({
  selector: 'app-support',
  templateUrl: './support.component.html',
  styleUrls: ['./support.component.scss']
})
export class SupportComponent implements OnInit {
  posts: PublicBlogPost[] = [];
  loading = true;
  complaintVisible = false;
  complaintDefaults: CustomerComplaintDefaults | null = null;

  constructor(
    private blogService: BlogService,
    private seo: SeoService,
    private lookupState: LookupStateService,
    private termsPoliciesService: TermsPoliciesService
  ) {}

  ngOnInit(): void {
    this.applySeo();
    this.blogService.getPosts(0, 6, 'GUIDE').subscribe(result => {
      this.posts = result.items || [];
      this.loading = false;
      this.applySeo();
    });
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

  openComplaint(): void {
    const msisdn = this.lookupState.currentLookedUpMsisdn;
    let phone = '';
    if (msisdn && String(msisdn).trim()) {
      const digits = String(msisdn).replace(/\D/g, '');
      const nine = digits.slice(-9).padStart(9, '0');
      phone = '0' + nine;
    }
    this.complaintDefaults = {
      entryPoint: 'FOOTER',
      phoneNumber: phone,
      customerName: '',
      email: '',
      relatedOrderId: null
    };
    this.complaintVisible = true;
  }

  openComplaintPolicy(event: Event): void {
    event.preventDefault();
    this.termsPoliciesService.openModal('complaint-resolution');
  }

  private applySeo(): void {
    const url = this.seo.toAbsoluteUrl('/ho-tro');
    const itemList = this.posts.map((post, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: this.seo.toAbsoluteUrl(`/blog/${post.slug}`),
      name: post.title
    }));

    this.seo.update({
      title: 'Hỗ trợ khách hàng và hướng dẫn gói cước',
      description: 'Xem hướng dẫn đăng ký gói data, liên hệ hotline Ultratel và gửi yêu cầu báo lỗi hoặc khiếu nại.',
      canonicalPath: '/ho-tro',
      type: 'website',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          name: 'Hỗ trợ khách hàng Ultratel',
          description: 'Hướng dẫn sử dụng dịch vụ, thông tin liên hệ và tiếp nhận khiếu nại.',
          url
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: this.seo.toAbsoluteUrl('/') },
            { '@type': 'ListItem', position: 2, name: 'Hỗ trợ', item: url }
          ]
        },
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Bài viết hướng dẫn',
          itemListElement: itemList
        }
      ]
    });
  }
}
