/**
 * PayTR iFrame API TypeScript types.
 * Reference: https://dev.paytr.com/en/iframe-api
 */

export interface PayTRConfig {
  merchantId: string;
  merchantKey: string;
  merchantSalt: string;
  testMode: "0" | "1";
}

export interface CreateTokenParams {
  /** Kullanıcı IP adresi */
  userIp: string;
  /** Benzersiz sipariş numarası (Payment.merchantOid) */
  merchantOid: string;
  /** Kullanıcı e-posta */
  email: string;
  /** Ödeme tutarı kuruş cinsinden (150000 = 1500 TL) */
  paymentAmount: number;
  /** Para birimi */
  currency: "TL";
  /** Base64 encoded JSON sepet verisi */
  userBasket: string;
  /** 0 = taksit açık, 1 = taksit kapalı */
  noInstallment: "0" | "1";
  /** Maksimum taksit sayısı. "0" = merchant panel ayarı */
  maxInstallment: "0" | "2" | "3" | "6" | "9" | "12";
  /** Ad soyad */
  userName: string;
  /** Adres */
  userAddress: string;
  /** Telefon */
  userPhone: string;
  /** Başarılı ödeme sonrası yönlendirme URL */
  merchantOkUrl: string;
  /** Başarısız ödeme sonrası yönlendirme URL */
  merchantFailUrl: string;
}

export interface PayTRTokenResponse {
  status: "success" | "failed";
  token?: string;
  reason?: string;
}

export interface PayTRCallbackParams {
  /** Sipariş numarası */
  merchant_oid: string;
  /** Ödeme durumu */
  status: "success" | "failed";
  /** Toplam tutar (kuruş) */
  total_amount: string;
  /** HMAC doğrulama hash'i */
  hash: string;
  /** "1" ise test modu */
  test_mode?: string;
}
