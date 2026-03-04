/**
 * PayTR iFrame API client.
 * Token oluşturma ve callback hash doğrulama.
 *
 * Credentials env variables'dan okunur.
 * PAYTR_MERCHANT_ID yoksa tüm operasyonlar graceful hata döner.
 */

import crypto from "crypto";
import type {
  PayTRConfig,
  CreateTokenParams,
  PayTRTokenResponse,
  PayTRCallbackParams,
} from "./types";

const PAYTR_TOKEN_URL = "https://www.paytr.com/odeme/api/get-token";

function getConfig(): PayTRConfig | null {
  const merchantId = process.env.PAYTR_MERCHANT_ID;
  const merchantKey = process.env.PAYTR_MERCHANT_KEY;
  const merchantSalt = process.env.PAYTR_MERCHANT_SALT;

  if (!merchantId || !merchantKey || !merchantSalt) {
    return null;
  }

  return {
    merchantId,
    merchantKey,
    merchantSalt,
    testMode: (process.env.PAYTR_TEST_MODE ?? "1") as "0" | "1",
  };
}

/**
 * PayTR token request için HMAC-SHA256 hash oluşturur.
 *
 * Hash input: merchant_id + user_ip + merchant_oid + email +
 *             payment_amount + user_basket + no_installment +
 *             max_installment + currency + test_mode + merchant_salt
 */
export function generateTokenHash(
  config: PayTRConfig,
  params: CreateTokenParams
): string {
  const hashStr =
    config.merchantId +
    params.userIp +
    params.merchantOid +
    params.email +
    params.paymentAmount.toString() +
    params.userBasket +
    params.noInstallment +
    params.maxInstallment +
    params.currency +
    config.testMode +
    config.merchantSalt;

  return crypto
    .createHmac("sha256", config.merchantKey)
    .update(hashStr)
    .digest("base64");
}

/**
 * PayTR callback hash'ini doğrular.
 *
 * Hash input: merchant_oid + merchant_salt + status + total_amount
 */
export function verifyCallbackHash(
  config: PayTRConfig,
  params: PayTRCallbackParams
): boolean {
  const hashStr =
    params.merchant_oid +
    config.merchantSalt +
    params.status +
    params.total_amount;

  const expectedHash = crypto
    .createHmac("sha256", config.merchantKey)
    .update(hashStr)
    .digest("base64");

  return expectedHash === params.hash;
}

/**
 * Sepet verisini PayTR formatında Base64 encode eder.
 * Her öğe: [isim, fiyat_kurus_string, adet]
 */
export function encodeBasket(
  items: Array<[string, string, number]>
): string {
  return Buffer.from(JSON.stringify(items)).toString("base64");
}

/**
 * Benzersiz merchant_oid oluşturur.
 * Format: TG-{timestamp_base36}-{random_hex}
 */
export function generateMerchantOid(): string {
  const ts = Date.now().toString(36);
  const rand = crypto.randomBytes(4).toString("hex");
  return `TG-${ts}-${rand}`;
}

/**
 * PayTR'den iframe token ister.
 * Credentials yoksa hata döner.
 */
export async function createIframeToken(
  params: CreateTokenParams
): Promise<
  { success: true; token: string } | { success: false; error: string }
> {
  const config = getConfig();
  if (!config) {
    console.warn("[PayTR] PAYTR_MERCHANT_ID tanımlı değil, token oluşturulamadı");
    return { success: false, error: "PayTR yapılandırılmamış" };
  }

  const paytrToken = generateTokenHash(config, params);

  const body = new URLSearchParams({
    merchant_id: config.merchantId,
    user_ip: params.userIp,
    merchant_oid: params.merchantOid,
    email: params.email,
    payment_amount: params.paymentAmount.toString(),
    payment_type: "card",
    currency: params.currency,
    user_basket: params.userBasket,
    no_installment: params.noInstallment,
    max_installment: params.maxInstallment,
    test_mode: config.testMode,
    merchant_ok_url: params.merchantOkUrl,
    merchant_fail_url: params.merchantFailUrl,
    user_name: params.userName,
    user_address: params.userAddress,
    user_phone: params.userPhone,
    paytr_token: paytrToken,
    debug_on: config.testMode,
  });

  try {
    const res = await fetch(PAYTR_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    const data: PayTRTokenResponse = await res.json();

    if (data.status === "success" && data.token) {
      return { success: true, token: data.token };
    }

    console.error("[PayTR] Token hatası:", data.reason);
    return { success: false, error: data.reason ?? "Token oluşturulamadı" };
  } catch (err) {
    console.error("[PayTR] Bağlantı hatası:", err);
    return { success: false, error: "PayTR bağlantı hatası" };
  }
}

/**
 * PayTR callback hash'ini doğrular.
 * Credentials yoksa null döner.
 */
export function verifyCallback(
  params: PayTRCallbackParams
): boolean | null {
  const config = getConfig();
  if (!config) return null;
  return verifyCallbackHash(config, params);
}
