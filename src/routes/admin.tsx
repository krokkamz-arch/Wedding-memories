import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FolderOpen,
  Images,
  KeyRound,
  LoaderCircle,
  LogOut,
  Mail,
  Pencil,
  Eye,
  EyeOff,
  X,
  ShieldCheck,
  ImagePlus,
} from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type GalleryCategory = Tables<"gallery_categories">;

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Administração — Wedding Memories" },
      { name: "description", content: "Área privada de gestão do álbum Wedding Memories." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationMessage, setRegistrationMessage] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [photoCount, setPhotoCount] = useState(0);
  const [publishedCount, setPublishedCount] = useState(0);
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [activeSection, setActiveSection] = useState<"overview" | "photos" | "chapters">("overview");
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [draftCategoryName, setDraftCategoryName] = useState("");
  const [draftCategoryDescription, setDraftCategoryDescription] = useState("");
  const [categoryFeedback, setCategoryFeedback] = useState("");
  const [isSavingCategory, setIsSavingCategory] = useState(false);

  useEffect(() => {
    let active = true;

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setErrorMessage("Não foi possível verificar a sessão. Tente novamente.");
      setUserId(data.session?.user.id ?? null);
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
      setIsAdmin(null);
      setErrorMessage("");
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;

    if (!userId) {
      setIsAdmin(false);
      return () => {
        active = false;
      };
    }

    setIsLoading(true);
    void (async () => {
      const { data: allowed, error } = await supabase.rpc("has_role", {
        _user_id: userId,
        _role: "admin",
      });

      if (!active) return;

      if (error || !allowed) {
        setIsAdmin(false);
        setIsLoading(false);
        if (error) setErrorMessage("Não foi possível validar as permissões desta conta.");
        return;
      }

      setIsAdmin(true);
      const [allPhotos, publicPhotos, categoryResult] = await Promise.all([
        supabase.from("gallery_photos").select("id", { count: "exact", head: true }),
        supabase
          .from("gallery_photos")
          .select("id", { count: "exact", head: true })
          .eq("is_published", true),
        supabase
          .from("gallery_categories")
          .select("*")
          .order("sort_order", { ascending: true }),
      ]);

      if (!active) return;
      setPhotoCount(allPhotos.count ?? 0);
      setPublishedCount(publicPhotos.count ?? 0);
      if (categoryResult.data) setCategories(categoryResult.data);
      if (allPhotos.error || publicPhotos.error || categoryResult.error) {
        setErrorMessage("O acesso está autorizado, mas alguns dados não puderam ser carregados.");
      }
      setIsLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [userId]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setErrorMessage("Não foi possível iniciar sessão. Verifique os dados de acesso.");
    } else {
      setPassword("");
      const { data: claimResult, error: claimError } = await supabase.rpc("claim_first_admin");
      if (!claimError && claimResult === "claimed") setRegistrationMessage("Acesso administrativo confirmado.");
      else if (!claimError && claimResult === "email_not_confirmed") setRegistrationMessage("Confirme o email para reivindicar a administração.");
      else if (!claimError && claimResult === "admin_already_exists") setRegistrationMessage("A administração inicial já foi reivindicada.");
      else if (!claimError && claimResult === "not_eligible") setRegistrationMessage("Esta conta não é elegível para a primeira administração.");
    }
    setIsSubmitting(false);
  }

  async function handleRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setRegistrationMessage("");
    setIsSubmitting(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: window.location.origin + "/admin" },
    });
    if (error) {
      setErrorMessage("Não foi possível criar a conta. Verifique o email e a palavra-passe.");
    } else if (data.session) {
      const { data: result, error: claimError } = await supabase.rpc("claim_first_admin");
      if (claimError) setRegistrationMessage("Conta criada. A validação administrativa ainda não está activa no servidor.");
      else if (result === "claimed" || result === "already_admin") setRegistrationMessage("Conta criada e acesso administrativo confirmado.");
      else if (result === "email_not_confirmed") setRegistrationMessage("Confirme o email antes de reivindicar a administração.");
      else if (result === "admin_already_exists") setRegistrationMessage("A administração inicial já foi reivindicada.");
      else setRegistrationMessage("Conta criada. Apenas o endereço autorizado pode reivindicar a primeira administração.");
    } else {
      setRegistrationMessage("Conta criada. Consulte o email para confirmar o endereço e depois inicie sessão.");
    }
    setPassword("");
    setIsSubmitting(false);
  }

  async function handleLogout() {
    setErrorMessage("");
    const { error } = await supabase.auth.signOut();
    if (error) setErrorMessage("Não foi possível terminar a sessão. Tente novamente.");
  }

  function beginCategoryEdit(category: GalleryCategory) {
    setEditingCategoryId(category.id);
    setDraftCategoryName(category.name);
    setDraftCategoryDescription(category.description ?? "");
  }

  async function refreshCategories() {
    const { data, error } = await supabase
      .from("gallery_categories")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) {
      setCategoryFeedback("Não foi possível actualizar a lista de capítulos. Tente novamente.");
      return false;
    }

    setCategories(data ?? []);
    return true;
  }

  async function saveCategoryChanges() {
    if (!editingCategoryId || !draftCategoryName.trim() || isSavingCategory) return;

    setIsSavingCategory(true);
    setCategoryFeedback("");

    const { error } = await supabase
      .from("gallery_categories")
      .update({
        name: draftCategoryName.trim(),
        description: draftCategoryDescription.trim() || null,
      })
      .eq("id", editingCategoryId);

    if (error) {
      setCategoryFeedback("Não foi possível guardar este capítulo. Verifique as permissões e tente novamente.");
      setIsSavingCategory(false);
      return;
    }

    const refreshed = await refreshCategories();
    if (refreshed) {
      setEditingCategoryId(null);
      setDraftCategoryName("");
      setDraftCategoryDescription("");
      setCategoryFeedback("Capítulo actualizado e guardado com sucesso.");
    }
    setIsSavingCategory(false);
  }

  async function moveCategory(categoryId: string, direction: -1 | 1) {
    if (isSavingCategory) return;

    const orderedCategories = [...categories].sort((a, b) => a.sort_order - b.sort_order);
    const index = orderedCategories.findIndex((category) => category.id === categoryId);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= orderedCategories.length) return;

    const currentCategory = orderedCategories[index];
    const nextCategory = orderedCategories[nextIndex];
    if (!currentCategory || !nextCategory) return;

    setIsSavingCategory(true);
    setCategoryFeedback("");

    const firstUpdate = await supabase
      .from("gallery_categories")
      .update({ sort_order: nextCategory.sort_order })
      .eq("id", currentCategory.id);

    if (firstUpdate.error) {
      setCategoryFeedback("Não foi possível alterar a ordem dos capítulos.");
      await refreshCategories();
      setIsSavingCategory(false);
      return;
    }

    const secondUpdate = await supabase
      .from("gallery_categories")
      .update({ sort_order: currentCategory.sort_order })
      .eq("id", nextCategory.id);

    if (secondUpdate.error) {
      setCategoryFeedback("A ordem ficou parcialmente actualizada. Recarregámos os dados; tente novamente.");
      await refreshCategories();
      setIsSavingCategory(false);
      return;
    }

    const refreshed = await refreshCategories();
    if (refreshed) setCategoryFeedback("Ordem dos capítulos guardada.");
    setIsSavingCategory(false);
  }

  async function toggleCategory(categoryId: string) {
    if (isSavingCategory) return;

    const category = categories.find((item) => item.id === categoryId);
    if (!category) return;

    setIsSavingCategory(true);
    setCategoryFeedback("");

    const { error } = await supabase
      .from("gallery_categories")
      .update({ is_active: !category.is_active })
      .eq("id", categoryId);

    if (error) {
      setCategoryFeedback("Não foi possível alterar o estado deste capítulo.");
      setIsSavingCategory(false);
      return;
    }

    const refreshed = await refreshCategories();
    if (refreshed) {
      setCategoryFeedback(category.is_active ? "Capítulo desactivado." : "Capítulo activado.");
    }
    setIsSavingCategory(false);
  }

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f3f1e9] px-6 text-[#183b2e]">
        <div className="flex items-center gap-3 text-sm">
          <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
          A verificar acesso seguro…
        </div>
      </main>
    );
  }

  if (!userId || !isAdmin) {
    const signedInWithoutAccess = Boolean(userId) && isAdmin === false;

    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f3f1e9] px-5 py-12 text-[#183b2e]">
        <div className="pointer-events-none absolute -right-28 -top-32 size-[28rem] rounded-full bg-[#d8c9a7]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-32 size-[30rem] rounded-full bg-[#315b45]/10 blur-3xl" />

        <section className="relative w-full max-w-md border border-[#d8d3c5] bg-[#fbfaf6]/95 px-7 py-9 shadow-[0_28px_90px_-55px_rgba(24,59,46,0.45)] sm:px-10 sm:py-11">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[#56705f] transition-colors hover:text-[#183b2e]"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Voltar ao álbum
          </Link>

          <div className="mt-10 flex size-12 items-center justify-center border border-[#c5b58e] text-[#8a7448]">
            <ShieldCheck className="size-5" strokeWidth={1.5} aria-hidden="true" />
          </div>

          <p className="mt-7 text-[0.62rem] font-semibold uppercase tracking-[0.28em] text-[#8a7448]">
            Wedding Memories · Área privada
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight tracking-[-0.03em] sm:text-[2.8rem]">
            {signedInWithoutAccess ? "Acesso restrito" : isRegistering ? "Criar conta" : "Bem-vindo de volta"}
          </h1>
          <p className="mt-4 text-sm leading-7 text-[#68756b]">
            {signedInWithoutAccess
              ? "Esta conta não tem permissões de administração. Termine a sessão ou contacte o responsável pelo álbum."
              : "Entre com as credenciais de administrador para gerir as memórias do álbum."}
          </p>

          {signedInWithoutAccess ? (
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="mt-8 inline-flex h-12 w-full items-center justify-center gap-2 bg-[#183b2e] px-5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#28543f]"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Terminar sessão
            </button>
          ) : (
            <form onSubmit={isRegistering ? handleRegistration : handleLogin} className="mt-8 space-y-5">
              <label className="block">
                <span className="mb-2 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-[#52675a]">
                  Email
                </span>
                <span className="flex h-12 items-center gap-3 border border-[#d8d3c5] bg-white px-4 focus-within:border-[#56705f]">
                  <Mail className="size-4 text-[#8a947f]" aria-hidden="true" />
                  <input
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="admin@exemplo.com"
                    className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#183b2e] outline-none placeholder:text-[#a3a79d]"
                  />
                </span>
              </label>

              <label className="block">
                <span className="mb-2 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-[#52675a]">
                  Palavra-passe
                </span>
                <span className="flex h-12 items-center gap-3 border border-[#d8d3c5] bg-white px-4 focus-within:border-[#56705f]">
                  <KeyRound className="size-4 text-[#8a947f]" aria-hidden="true" />
                  <input
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="A sua palavra-passe"
                    className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#183b2e] outline-none placeholder:text-[#a3a79d]"
                  />
                </span>
              </label>

              {errorMessage && (
                <p role="alert" className="border-l-2 border-[#a65d4e] bg-[#a65d4e]/5 px-3 py-2 text-xs leading-5 text-[#8b493d]">
                  {errorMessage}
                </p>
              )}
              {registrationMessage && (
                <p role="status" aria-live="polite" className="border-l-2 border-[#52765c] bg-[#52765c]/5 px-3 py-2 text-xs leading-5 text-[#42634b]">
                  {registrationMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-12 w-full items-center justify-center gap-2 bg-[#183b2e] px-5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#28543f] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="size-4" aria-hidden="true" />
                )}
                {isSubmitting ? (isRegistering ? "A criar conta…" : "A validar…") : isRegistering ? "Criar conta" : "Entrar no painel"}
              </button>
              <button type="button" onClick={() => { setIsRegistering((value) => !value); setErrorMessage(""); setRegistrationMessage(""); }} className="w-full py-2 text-[0.65rem] font-semibold uppercase tracking-[0.13em] text-[#56705f] hover:text-[#183b2e]">
                {isRegistering ? "Já tem conta? Iniciar sessão" : "Primeira vez aqui? Criar conta"}
              </button>
            </form>
          )}

          {errorMessage && signedInWithoutAccess && (
            <p role="alert" className="mt-4 text-xs leading-5 text-[#8b493d]">{errorMessage}</p>
          )}
          {registrationMessage && signedInWithoutAccess && (
            <p role="status" aria-live="polite" className="mt-4 border-l-2 border-[#52765c] bg-[#52765c]/5 px-3 py-2 text-xs leading-5 text-[#42634b]">
              {registrationMessage}
            </p>
          )}

          <p className="mt-8 border-t border-[#e5e0d4] pt-5 text-[0.65rem] leading-5 text-[#8b9388]">
            O registo é público. A administração exige confirmação de email e autorização específica no servidor.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f3f1e9] text-[#183b2e]">
      <header className="border-b border-[#ded9cc] bg-[#fbfaf6]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
          <div>
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.25em] text-[#8a7448]">
              Wedding Memories
            </p>
            <p className="mt-1 font-display text-2xl">Administração</p>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-2 border border-[#d8d3c5] px-4 py-2.5 text-[0.65rem] font-semibold uppercase tracking-[0.13em] transition-colors hover:border-[#183b2e] hover:bg-[#183b2e] hover:text-white"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Terminar sessão</span>
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-[#8a7448]">
              Visão geral
            </p>
            <h1 className="mt-2 font-display text-4xl tracking-[-0.03em] sm:text-5xl">
              O álbum, num só lugar.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[#68756b]">
              A gestão de capítulos está ligada à base de dados. As alterações são guardadas e protegidas por permissões de administrador.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 self-start text-[0.65rem] font-semibold uppercase tracking-[0.15em] text-[#56705f] transition-colors hover:text-[#183b2e] sm:self-auto"
          >
            Ver álbum público <ArrowLeft className="size-3.5 rotate-180" aria-hidden="true" />
          </Link>
        </div>

        {errorMessage && (
          <p role="status" className="mt-6 border-l-2 border-[#b18b4e] bg-[#b18b4e]/10 px-4 py-3 text-sm text-[#6d5835]">
            {errorMessage}
          </p>
        )}


        <nav aria-label="Secções da administração" className="mt-9 flex flex-wrap gap-2 border-b border-[#ded9cc] pb-3">
          {([
            ["overview", "Visão geral"],
            ["photos", "Biblioteca"],
            ["chapters", "Capítulos"],
          ] as const).map(([section, label]) => (
            <button
              key={section}
              type="button"
              onClick={() => setActiveSection(section)}
              aria-current={activeSection === section ? "page" : undefined}
              className={activeSection === section ? "bg-[#183b2e] px-4 py-3 text-[0.65rem] font-semibold uppercase tracking-[0.15em] text-white" : "px-4 py-3 text-[0.65rem] font-semibold uppercase tracking-[0.15em] text-[#718074] transition-colors hover:bg-[#e9e6dc] hover:text-[#183b2e]"}
            >
              {label}
            </button>
          ))}
        </nav>

        {activeSection === "photos" ? (
          <section className="mt-8 overflow-hidden border border-[#ded9cc] bg-[#fbfaf6]">
            <div className="flex flex-col gap-4 border-b border-[#e7e2d7] px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[#8a7448]">Arquivo visual</p>
                <h2 className="mt-1 font-display text-2xl">Biblioteca de fotografias</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-[#68756b]">
                  Organize os registos do casamento, prepare os capítulos e acompanhe o estado de publicação.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 self-start border border-[#d8d3c5] px-3 py-2 text-[0.6rem] font-semibold uppercase tracking-[0.13em] text-[#8a7448]">
                <span className="size-1.5 rounded-full bg-[#b18b4e]" />
                Carregamento a activar
              </span>
            </div>
            <div className="grid gap-4 p-6 sm:grid-cols-3">
              <div className="border border-[#e7e2d7] bg-white/70 p-4">
                <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[#899187]">Na biblioteca</p>
                <p className="mt-2 font-display text-3xl">{photoCount}</p>
              </div>
              <div className="border border-[#e7e2d7] bg-white/70 p-4">
                <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[#899187]">Publicadas</p>
                <p className="mt-2 font-display text-3xl">{publishedCount}</p>
              </div>
              <div className="border border-[#e7e2d7] bg-white/70 p-4">
                <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[#899187]">Capítulos</p>
                <p className="mt-2 font-display text-3xl">{categories.length}</p>
              </div>
            </div>
            <div className="mx-6 mb-6 flex min-h-72 flex-col items-center justify-center border border-dashed border-[#cfc8b8] bg-[#f5f3ec] px-6 py-12 text-center">
              <div className="flex size-14 items-center justify-center border border-[#c5b58e] bg-[#fbfaf6] text-[#8a7448]">
                <ImagePlus className="size-6" strokeWidth={1.4} aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-2xl">O espaço das vossas memórias</h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-[#788277]">
                A área de carregamento está preparada para receber fotografias individuais ou em lote. O envio será activado depois de validarmos as permissões e o armazenamento privado.
              </p>
              <button type="button" disabled title="Disponível após a validação do armazenamento privado" className="mt-6 inline-flex h-11 cursor-not-allowed items-center gap-2 bg-[#d9d8ce] px-5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[#7c8278]">
                <ImagePlus className="size-4" aria-hidden="true" />
                Carregar fotografias
              </button>
              <p className="mt-3 text-[0.62rem] text-[#92998f]">Nenhum ficheiro será enviado nesta fase.</p>
            </div>
          </section>
        ) : null}

        {activeSection === "overview" ? (
          <section className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <article className="border border-[#ded9cc] bg-[#fbfaf6] p-6">
            <div className="flex items-center justify-between">
              <span className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#7b877c]">Fotografias</span>
              <Images className="size-5 text-[#8a7448]" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <p className="mt-5 font-display text-4xl">{photoCount}</p>
            <p className="mt-2 text-xs text-[#7b877c]">Registos na biblioteca</p>
          </article>
          <article className="border border-[#ded9cc] bg-[#fbfaf6] p-6">
            <div className="flex items-center justify-between">
              <span className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#7b877c]">Publicadas</span>
              <CheckCircle2 className="size-5 text-[#8a7448]" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <p className="mt-5 font-display text-4xl">{publishedCount}</p>
            <p className="mt-2 text-xs text-[#7b877c]">Visíveis no álbum público</p>
          </article>
          <article className="border border-[#ded9cc] bg-[#fbfaf6] p-6">
            <div className="flex items-center justify-between">
              <span className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#7b877c]">Capítulos</span>
              <FolderOpen className="size-5 text-[#8a7448]" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <p className="mt-5 font-display text-4xl">{categories.length}</p>
            <p className="mt-2 text-xs text-[#7b877c]">Categorias configuradas</p>
          </article>
          </section>
        ) : null}

        {activeSection !== "photos" ? (
        <section className="mt-10 border border-[#ded9cc] bg-[#fbfaf6]">
          <div className="flex items-center justify-between border-b border-[#e7e2d7] px-6 py-5">
            <div>
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[#8a7448]">Organização</p>
              <h2 className="mt-1 font-display text-2xl">Capítulos do álbum</h2>
            </div>
            <span className="text-xs text-[#879084]">{categories.length} categorias</span>
          </div>
          {editingCategoryId ? (
            <div className="border-b border-[#e7e2d7] bg-[#f5f3ec] px-6 py-6">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#8a7448]">Editar capítulo</p>
                  <h3 className="mt-1 font-display text-xl">Editar capítulo</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingCategoryId(null)}
                  aria-label="Fechar edição"
                  className="flex size-9 items-center justify-center border border-[#d8d3c5] text-[#68756b] transition-colors hover:border-[#183b2e] hover:text-[#183b2e]"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[#68756b]">Nome do capítulo</span>
                  <input
                    value={draftCategoryName}
                    onChange={(event) => setDraftCategoryName(event.target.value)}
                    maxLength={60}
                    className="h-11 w-full border border-[#d8d3c5] bg-white px-3 text-sm outline-none focus:border-[#56705f]"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[#68756b]">Descrição</span>
                  <input
                    value={draftCategoryDescription}
                    onChange={(event) => setDraftCategoryDescription(event.target.value)}
                    maxLength={180}
                    placeholder="Descrição breve do capítulo"
                    className="h-11 w-full border border-[#d8d3c5] bg-white px-3 text-sm outline-none focus:border-[#56705f]"
                  />
                </label>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void saveCategoryChanges()}
                  disabled={!draftCategoryName.trim() || isSavingCategory}
                  className="h-10 bg-[#183b2e] px-4 text-[0.62rem] font-semibold uppercase tracking-[0.13em] text-white transition-colors hover:bg-[#28543f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSavingCategory ? "A guardar…" : "Guardar alterações"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingCategoryId(null)}
                  className="h-10 px-3 text-[0.62rem] font-semibold uppercase tracking-[0.13em] text-[#68756b] hover:text-[#183b2e]"
                >
                  Cancelar
                </button>
              </div>
              <p className="mt-3 text-[0.65rem] leading-5 text-[#8b9388]">
                As alterações são guardadas directamente na base de dados.
              </p>
            </div>
          ) : null}
          <div className="divide-y divide-[#e7e2d7]">
            {categories.map((category, index) => (
              <div key={category.id} className="flex items-center gap-4 px-6 py-4">
                <span className="font-display text-lg text-[#a18b5e]">{String(index + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{category.name}</p>
                  <p className="mt-1 truncate text-xs text-[#899187]">{category.description || "Sem descrição"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={category.is_active ? "text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-[#52765c]" : "text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-[#9a7562]"}>
                    {category.is_active ? "Activa" : "Inactiva"}
                  </span>
                  {activeSection === "chapters" ? (
                    <div className="ml-2 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void moveCategory(category.id, -1)}
                        disabled={index === 0 || isSavingCategory}
                        aria-label={`Mover ${category.name} para cima`}
                        className="flex size-8 items-center justify-center border border-[#e1dccf] text-[#68756b] transition-colors hover:border-[#183b2e] hover:text-[#183b2e] disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <ChevronUp className="size-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void moveCategory(category.id, 1)}
                        disabled={index === categories.length - 1 || isSavingCategory}
                        aria-label={`Mover ${category.name} para baixo`}
                        className="flex size-8 items-center justify-center border border-[#e1dccf] text-[#68756b] transition-colors hover:border-[#183b2e] hover:text-[#183b2e] disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <ChevronDown className="size-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => beginCategoryEdit(category)}
                        aria-label={`Editar ${category.name}`}
                        className="flex size-8 items-center justify-center border border-[#e1dccf] text-[#68756b] transition-colors hover:border-[#183b2e] hover:text-[#183b2e]"
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleCategory(category.id)}
                        disabled={isSavingCategory}
                        aria-label={category.is_active ? `Desactivar ${category.name}` : `Activar ${category.name}`}
                        className="flex size-8 items-center justify-center border border-[#e1dccf] text-[#68756b] transition-colors hover:border-[#183b2e] hover:text-[#183b2e]"
                      >
                        {category.is_active ? <EyeOff className="size-3.5" aria-hidden="true" /> : <Eye className="size-3.5" aria-hidden="true" />}
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
            {categories.length === 0 && (
              <p className="px-6 py-8 text-sm text-[#7b877c]">Ainda não existem categorias para apresentar.</p>
            )}
          </div>
          {categoryFeedback ? (
            <p role="status" aria-live="polite" className="border-t border-[#e7e2d7] bg-[#f5f3ec] px-6 py-4 text-xs leading-6 text-[#52765c]">
              {categoryFeedback}
            </p>
          ) : null}
          {activeSection === "chapters" ? (
            <p className="border-t border-[#e7e2d7] bg-[#f5f3ec] px-6 py-4 text-xs leading-6 text-[#7b877c]">
              As alterações são gravadas no Lovable Cloud. A activação e desactivação controla a visibilidade do capítulo no álbum público.
            </p>
          ) : null}
        </section>
        ) : null}

        <p className="mt-8 text-center text-[0.65rem] tracking-[0.08em] text-[#92998f]">
          Painel privado · As permissões são verificadas no servidor da base de dados.
        </p>
      </div>
    </main>
  );
}
