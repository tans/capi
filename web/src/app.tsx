import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { PasswordResetForm } from "@/components/auth/password-reset-form";
import { Hero } from "@/components/home/hero";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Logo } from "@/components/logo";
import { LanguageSegmented, LanguageSwitcher } from "@/components/language-switcher";
import { LocaleProvider } from "@/components/locale-context";
import { AdminTools } from "@/components/dashboard/admin-tools";
import { AdminConsole } from "@/components/dashboard/admin-console";
import { RelaySettings } from "@/components/dashboard/relay-settings";
import { AccountMenu } from "@/components/dashboard/account-menu";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { WorkspaceSwitcher } from "@/components/dashboard/workspace-switcher";
import { getDictionary } from "@/lib/i18n";
import { localeHref, type Locale } from "@/lib/i18n/config";
import { HomePage, ContactPage, PricingPage, SkillsPage, TeamsPage } from "./marketing-pages";
import { PrivacyPage, TermsPage } from "./legal-pages";
import { KeysPage, UsagePage, PromptsPage, NewWorkspacePage, ChannelsPage, BillingPage, FilesPage, AccountPage, MembersPage, WorkspaceSettingsPage, RoutingSecurityPage, ModelEvalPage, MultimediaPage, InviteAcceptPage } from "./console-pages";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { useResource, type User, type Workspace } from "./api";
const DocsPages = lazy(() => import("./docs-pages"));
const ModelsPages = lazy(() => import("./models-pages"));

export function Feedback({ loading, error, locale }: { loading?: boolean; error?: Error; locale: Locale }) {
  if (loading) return <div role="status" className="flex items-center gap-3 py-10 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />{locale === "zh" ? "正在加载…" : "Loading…"}</div>;
  if (error) return <div role="alert" className="flex items-center gap-3 rounded-md border border-error/30 bg-error/5 px-3 py-2 text-sm text-error"><span>{error.message}</span><Button size="sm" variant="outline" onClick={() => window.dispatchEvent(new Event("capi:refresh"))}>{locale === "zh" ? "重试" : "Retry"}</Button></div>;
  return null;
}

function AuthPage({ locale, mode }: { locale: Locale; mode: "login" | "signup" }) {
  const t = getDictionary(locale);
  return <div className="flex min-h-screen flex-col bg-muted/30">
    <header className="border-b border-border bg-background"><div className="container-page flex h-14 items-center justify-between"><Link href={localeHref(locale, "/")} aria-label={t.common.homeAria}><Logo /></Link><div className="flex items-center gap-5"><Link href={localeHref(locale, "/")} className="text-xs text-muted-foreground">{t.auth.backToSite}</Link><LanguageSegmented locale={locale} /></div></div></header>
    <main className="flex flex-1 items-center justify-center px-5 py-12"><div className="w-full max-w-sm"><h1 className="display-3">{t.auth[mode].title}</h1><p className="mt-2 text-[13px] text-muted-foreground">{t.auth[mode].description}</p><div className="mt-8"><AuthForm mode={mode} dict={t.auth} localePrefix={`/${locale}`} /></div></div></main>
    <footer className="border-t border-border bg-background"><div className="container-page flex items-center justify-between py-5 text-xs text-muted-foreground"><span>© {new Date().getFullYear()} CAPI</span><div className="flex gap-4"><Link href={localeHref(locale, "/terms")}>{t.nav.terms}</Link><Link href={localeHref(locale, "/privacy")}>{t.nav.privacy}</Link></div></div></footer>
  </div>;
}

function PasswordResetPage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return <div className="flex min-h-screen flex-col bg-muted/30">
    <header className="border-b border-border bg-background"><div className="container-page flex h-14 items-center justify-between"><Link href={localeHref(locale, "/")} aria-label={t.common.homeAria}><Logo /></Link><div className="flex items-center gap-5"><Link href={localeHref(locale, "/")} className="text-xs text-muted-foreground">{t.auth.backToSite}</Link><LanguageSegmented locale={locale} /></div></div></header>
    <main className="flex flex-1 items-center justify-center px-5 py-12"><div className="w-full max-w-sm"><h1 className="display-3">{t.auth.reset.title}</h1><p className="mt-2 text-[13px] text-muted-foreground">{t.auth.reset.description}</p><div className="mt-8"><PasswordResetForm dict={t.auth} localePrefix={`/${locale}`} /></div></div></main>
    <footer className="border-t border-border bg-background"><div className="container-page flex items-center justify-between py-5 text-xs text-muted-foreground"><span>© {new Date().getFullYear()} CAPI</span><div className="flex gap-4"><Link href={localeHref(locale, "/terms")}>{t.nav.terms}</Link><Link href={localeHref(locale, "/privacy")}>{t.nav.privacy}</Link></div></div></footer>
  </div>;
}

function WorkspaceList({ locale }: { locale: Locale }) {
  const state = useResource<{ data: Workspace[] }>("/api/workspaces");
  const t = getDictionary(locale);
  const firstWorkspace = state.data?.data?.[0];
  if (firstWorkspace) return <Navigate to={localeHref(locale, `/dashboard/w/${firstWorkspace.id}`)} replace />;
  return <><h1 className="text-[22px] font-semibold">{t.dashboard.components.nav.workspace}</h1><Feedback {...state} locale={locale} />{state.data && <section className="mt-6 overflow-hidden rounded-md border border-border bg-card"><ul className="divide-y divide-border">{(state.data.data ?? []).map(workspace => <li key={workspace.id}><Link href={localeHref(locale, `/dashboard/w/${workspace.id}`)} className="flex items-center justify-between px-5 py-4 hover:bg-muted"><span className="font-medium">{workspace.name}</span><Badge variant="outline">{workspace.role}</Badge></Link></li>)}</ul>{!state.data.data?.length && <p className="p-8 text-sm text-muted-foreground">{locale === "zh" ? "暂无工作区" : "No workspaces yet"}</p>}</section>}</>;
}

function Dashboard({ locale }: { locale: Locale }) {
  const state = useResource<{ user: User }>("/api/auth/me");
  const location = useLocation();
  const t = getDictionary(locale);
  if (state.error?.status === 401) return <Navigate to={`${localeHref(locale, "/login")}?returnTo=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  if (!state.data) return <main className="container-page py-10"><Feedback {...state} locale={locale} /></main>;
  const user = state.data.user;
  const navUser = { permissions: user.role === "admin" ? ["admin:access"] : [] };
  const isAccountPage = location.pathname.endsWith("/dashboard/account");
  return <div className="dashboard-shell flex min-h-screen flex-col bg-muted/20">
    <header className="sticky top-0 z-40 border-b border-border bg-background"><div className="container-page flex h-14 min-w-0 items-center justify-between gap-4"><Link className="shrink-0" href={localeHref(locale, "/")} aria-label={t.common.homeAria}><Logo /></Link><div className="flex min-w-0 items-center gap-3"><Link href={localeHref(locale, "/docs")} className="hidden text-[13px] text-muted-foreground sm:inline">{t.nav.docs}</Link><LanguageSwitcher locale={locale} compact /><WorkspaceSwitcher locale={locale} /><AccountMenu locale={locale} user={user} labels={{ trigger: t.common.accountAria, management: t.dashboard.account.title, signOut: t.common.signOut, signOutError: t.common.signOutError }} destination={localeHref(locale, "/")} /></div></div></header>
    <div className={`container-page flex-1 py-8 ${isAccountPage ? "flex justify-center" : ""}`}><div className={isAccountPage ? "w-full max-w-3xl" : "grid gap-8 lg:grid-cols-[190px_minmax(0,1fr)]"}>{!isAccountPage && <aside className="hidden lg:block"><div className="sticky top-24"><AppSidebar locale={locale} user={navUser} /></div></aside>}<main className="min-w-0">{!isAccountPage && <div className="mb-6 overflow-x-auto lg:hidden"><AppSidebar locale={locale} user={navUser} className="flex-row gap-1" /></div>}<Routes><Route index element={<WorkspaceList locale={locale} />} /><Route path="account" element={<AccountPage locale={locale} />} /><Route path="settings" element={<Navigate to={localeHref(locale, "/dashboard/account")} replace />} /><Route path="admin" element={<AdminConsole locale={locale} section="overview" />} /><Route path="admin/channels" element={<AdminConsole locale={locale} section="channels" />} /><Route path="admin/groups" element={<AdminConsole locale={locale} section="groups" />} /><Route path="admin/users" element={<AdminTools locale={locale} section="users" />} /><Route path="admin/pricing" element={<AdminTools locale={locale} section="pricing" />} /><Route path="admin/settings" element={<RelaySettings locale={locale} />} /><Route path="admin/redeem-codes" element={<AdminTools locale={locale} section="codes" />} /><Route path="workspaces/new" element={<NewWorkspacePage locale={locale} />} /><Route path="w/:workspaceId" element={<UsagePage locale={locale} view="overview" />} /><Route path="w/:workspaceId/channels" element={<ChannelsPage locale={locale} />} /><Route path="w/:workspaceId/keys" element={<KeysPage locale={locale} />} /><Route path="w/:workspaceId/usage" element={<UsagePage locale={locale} />} /><Route path="w/:workspaceId/logs" element={<UsagePage locale={locale} view="logs" />} /><Route path="w/:workspaceId/prompts" element={<PromptsPage locale={locale} />} /><Route path="w/:workspaceId/billing" element={<BillingPage locale={locale} />} /><Route path="w/:workspaceId/files" element={<FilesPage locale={locale} />} /><Route path="w/:workspaceId/multimedia" element={<MultimediaPage locale={locale} />} /><Route path="w/:workspaceId/routing-security" element={<RoutingSecurityPage locale={locale} />} /><Route path="w/:workspaceId/model-eval" element={<ModelEvalPage locale={locale} />} /><Route path="w/:workspaceId/members" element={<MembersPage locale={locale} />} /><Route path="w/:workspaceId/settings" element={<WorkspaceSettingsPage locale={locale} />} /><Route path="*" element={<PendingPage locale={locale} />} /></Routes></main></div></div>
  </div>;
}

function PendingPage({ locale }: { locale: Locale }) {
  const copy = locale === "zh"
    ? { title: "页面不存在", body: "这个地址没有对应的页面。你可以返回首页或查看文档。", home: "返回首页", docs: "查看文档" }
    : { title: "Page not found", body: "There is no page at this address. Return home or browse the docs.", home: "Back home", docs: "Browse docs" };
  return <section className="py-12" role="status">
    <p className="eyebrow">404</p>
    <h1 className="mt-3 text-xl font-semibold">{copy.title}</h1>
    <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">{copy.body}</p>
    <div className="mt-6 flex flex-wrap gap-2">
      <Button asChild size="sm" variant="brand"><Link href={localeHref(locale, "/")}>{copy.home}</Link></Button>
      <Button asChild size="sm" variant="outline"><Link href={localeHref(locale, "/docs")}>{copy.docs}</Link></Button>
    </div>
  </section>;
}

// Send aggregate public-page views directly; do not load third-party JavaScript in an API-key console.
let lastAnalyticsPath = "";
function trackPublicPage(pathname: string, title: string) {
  if (window.location.hostname !== "capi.minapp.xin" || navigator.doNotTrack === "1") return;
  if (lastAnalyticsPath === pathname) return;
  lastAnalyticsPath = pathname;
  let referrer = "";
  try {
    const url = new URL(document.referrer);
    if (url.origin !== window.location.origin && /^https?:$/.test(url.protocol)) referrer = url.origin;
  } catch {}
  void fetch("https://umami.minapp.xin/api/send", {
    method: "POST", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "event", payload: {
      website: "d35bcc51-0567-54bc-8a9d-08b0bb00e64b",
      hostname: window.location.hostname, url: pathname, title,
      referrer, language: navigator.language, screen: `${window.screen.width}x${window.screen.height}`,
    } }),
  }).catch(() => {});
}

function PublicMetadata({ locale }: { locale: Locale }) {
  const location = useLocation();
  useEffect(() => {
    const route = location.pathname.split("/").filter(Boolean).slice(1).join("/");
    const dictionary = getDictionary(locale);
    const pages: Record<string, { title: string; description: string }> = {
      "": dictionary.meta,
      pricing: dictionary.pricing,
      teams: dictionary.teams,
      contact: dictionary.contact,
      skills: dictionary.skills,
      privacy: { title: dictionary.privacy.title, description: dictionary.privacy.intro },
      terms: { title: dictionary.terms.title, description: dictionary.terms.intro },
    };
    const page = pages[route];
    if (!page) { lastAnalyticsPath = ""; return; }

    document.title = `${page.title} | CAPI`;
    if (/^\/(en|zh)(\/(pricing|teams|contact|skills|privacy|terms))?\/?$/.test(location.pathname)) trackPublicPage(location.pathname, page.title);
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) description.content = page.description;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = location.pathname;
    for (const [language, prefix] of [["en", "/en"], ["zh-CN", "/zh"]] as const) {
      const alternate = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${language}"]`);
      if (alternate) alternate.href = `${prefix}${location.pathname.replace(/^\/(en|zh)/, "")}`;
    }
  }, [locale, location.pathname]);
  return null;
}

export function App() {
  const location = useLocation();
  const locale: Locale = location.pathname.split("/")[1] === "zh" ? "zh" : "en";
  useEffect(() => { document.documentElement.lang = locale === "zh" ? "zh-CN" : "en"; }, [locale]);
  if (!/^\/(en|zh)(\/|$)/.test(location.pathname)) {
    const preferred = document.cookie.includes("CAPI_LOCALE=zh") ? "zh" : "en";
    return <Navigate to={`/${preferred}${location.pathname === "/" ? "" : location.pathname}${location.search}${location.hash}`} replace />;
  }
  return <LocaleProvider locale={locale}><PublicMetadata locale={locale} /><Routes>
    <Route path="/:locale/login" element={<AuthPage locale={locale} mode="login" />} />
    <Route path="/:locale/signup" element={<AuthPage locale={locale} mode="signup" />} />
    <Route path="/:locale/forgot-password" element={<PasswordResetPage locale={locale} />} />
    <Route path="/:locale/invite/accept" element={<><SiteHeader locale={locale} /><InviteAcceptPage locale={locale} /><SiteFooter locale={locale} /></>} />
    <Route path="/:locale/dashboard/*" element={<Dashboard locale={locale} />} />
    <Route path="/:locale/docs/*" element={<><SiteHeader locale={locale} /><Suspense fallback={<main className="container-docs"><Feedback loading locale={locale} /></main>}><DocsPages locale={locale} /></Suspense><SiteFooter locale={locale} /></>} />
    <Route path="/:locale/models/*" element={<><SiteHeader locale={locale} /><Suspense fallback={<main className="container-page py-14"><Feedback loading locale={locale} /></main>}><ModelsPages locale={locale} /></Suspense><SiteFooter locale={locale} /></>} />
    <Route path="*" element={<><SiteHeader locale={locale} /><main><Routes><Route path="/:locale" element={<HomePage locale={locale} />} /><Route path="/:locale/pricing" element={<PricingPage locale={locale} />} /><Route path="/:locale/teams" element={<TeamsPage locale={locale} />} /><Route path="/:locale/contact" element={<ContactPage locale={locale} />} /><Route path="/:locale/skills" element={<SkillsPage locale={locale} />} /><Route path="/:locale/privacy" element={<PrivacyPage locale={locale} />} /><Route path="/:locale/terms" element={<TermsPage locale={locale} />} /><Route path="*" element={<div className="container-page"><PendingPage locale={locale} /></div>} /></Routes></main><SiteFooter locale={locale} /></>} />
  </Routes></LocaleProvider>;
}
