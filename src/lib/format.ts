const tl = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 0,
});
const tl2 = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 2,
});
const num = new Intl.NumberFormat("tr-TR");
const pct = new Intl.NumberFormat("tr-TR", { style: "percent", maximumFractionDigits: 1 });
const dateFmt = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" });
const shortDate = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" });
const monthFmt = new Intl.DateTimeFormat("tr-TR", { month: "short", year: "2-digit" });

export const formatTL = (n: number) => tl.format(n);
export const formatTLPrecise = (n: number) => tl2.format(n);
export const formatNumber = (n: number) => num.format(n);
export const formatPercent = (n: number) => pct.format(n);
export const formatDate = (iso: string) => dateFmt.format(new Date(iso));
export const formatShortDate = (iso: string) => shortDate.format(new Date(iso));
export const formatMonth = (iso: string) => monthFmt.format(new Date(iso));

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.round(diff / 60000);
  if (min < 1) return "az önce";
  if (min < 60) return `${min} dk önce`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} saat önce`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d} gün önce`;
  return formatShortDate(iso);
}

export function greeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 6) return "İyi geceler";
  if (h < 12) return "Günaydın";
  if (h < 18) return "Merhaba";
  return "İyi akşamlar";
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? name;
}
