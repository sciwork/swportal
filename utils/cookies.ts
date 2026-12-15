import Cookies from "js-cookie";
import {
  COOKIE_IS_COOKIE_CONSENTED_KEY,
  type CookieConsentValue,
} from "@/configurations/constants";

export function getCookieConsent(): CookieConsentValue | undefined {
  const value = Cookies.get(COOKIE_IS_COOKIE_CONSENTED_KEY);
  return value === "accepted" || value === "rejected" ? value : undefined;
}

export function setCookieConsent(value: CookieConsentValue): void {
  Cookies.set(COOKIE_IS_COOKIE_CONSENTED_KEY, value, {
    expires: 365,
    sameSite: "strict",
    path: "/",
    secure: window.location.protocol === "https:",
  });
}
