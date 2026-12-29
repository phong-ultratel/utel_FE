import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { LookupStateService } from './lookup-state.service';

export type PackageActionType = 'VIEW_DETAIL' | 'REGISTER';

@Injectable({
  providedIn: 'root'
})
export class PackageActionTrackingService {
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient, private lookupState: LookupStateService) {}

  /**
   * Ghi nhận bấm Đăng ký / Xem chi tiết khi khách đã tra cứu SĐT.
   * Bỏ qua im lặng nếu chưa tra cứu hoặc phiên hết hạn.
   */
  track(actionType: PackageActionType, packageCode?: string | null, packageName?: string | null): void {
    const phoneNumber = (this.lookupState.currentLookedUpMsisdn || '').trim();
    const code = (packageCode || '').trim();
    if (!phoneNumber || this.lookupState.currentStatus !== 'success' || this.lookupState.isSessionExpired() || !code) {
      return;
    }

    this.http
      .post<void>(`${this.baseUrl}/public/package-actions`, {
        sessionId: this.lookupState.getOrCreateSessionId(),
        phoneNumber,
        actionType,
        packageCode: code,
        packageName: (packageName || '').trim() || undefined
      })
      .subscribe({
        error: () => {
          // Tracking không được làm gián đoạn luồng mua hàng.
        }
      });
  }
}
