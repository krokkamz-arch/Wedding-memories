import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, LoaderCircle, Pencil, Trash2, Eye, EyeOff, X, UploadCloud } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type GalleryCategory = Tables<"gallery_categories">;
type GalleryPhoto = Tables<"gallery_photos">;
type PhotoWithUrl = GalleryPhoto & { previewUrl: string };

type Props = {
  categories: GalleryCategory[];
  onCountsChange: (total: number, published: number) => void;
};

const MAX_FILE_SIZE = 20 * 1024 * 1024;

function describeUploadError(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error.trim()) return error;
  if (error && typeof error === "object") {
    const detail = error as { message?: unknown; error?: unknown; statusCode?: unknown; status?: unknown; code?: unknown; details?: unknown; hint?: unknown };
    const parts = [detail.message, detail.error, detail.details, detail.hint]
      .filter((part): part is string => typeof part === "string" && part.trim().length > 0);
    const code = detail.statusCode ?? detail.status ?? detail.code;
    if (code !== undefined) parts.push(`código ${String(code)}`);
    if (parts.length) return parts.join(" — ");
    try { return JSON.stringify(error); } catch { return "Erro desconhecido devolvido pelo serviço de armazenamento."; }
  }
  return "Erro desconhecido devolvido pelo serviço de armazenamento.";
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timeoutId: number | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timeoutId = window.setTimeout(() => reject(new Error("O envio demorou demasiado tempo. Verifique a ligação à internet e tente novamente.")), timeoutMs);
      }),
    ]);
  } finally {
    if (timeoutId !== undefined) window.clearTimeout(timeoutId);
  }
}

export function AdminPhotoLibrary({ categories, onCountsChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const onCountsChangeRef = useRef(onCountsChange);
  onCountsChangeRef.current = onCountsChange;
  const [photos, setPhotos] = useState<PhotoWithUrl[]>([]);
  const [uploadCategoryId, setUploadCategoryId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftDescription, setDraftDescription] = useState("");
  const [draftCategoryId, setDraftCategoryId] = useState("");
  const [draftPublished, setDraftPublished] = useState(false);
  const [draftFeatured, setDraftFeatured] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const loadPhotos = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error: queryError } = await supabase
        .from("gallery_photos")
        .select("*")
        .order("sort_order", { ascending: false });
      if (queryError) throw queryError;
      const withUrls = await Promise.all((data ?? []).map(async (photo) => {
        const { data: signed, error: signedError } = await supabase.storage
          .from("wedding-photos")
          .createSignedUrl(photo.storage_path, 60 * 60);
        if (signedError) return { ...photo, previewUrl: "" };
        return { ...photo, previewUrl: signed?.signedUrl ?? "" };
      }));
      setPhotos(withUrls);
      onCountsChangeRef.current(withUrls.length, withUrls.filter((photo) => photo.is_published).length);
    } catch (loadError) {
      console.error("Falha ao carregar biblioteca:", loadError);
      setError(loadError instanceof Error ? `Não foi possível carregar a biblioteca: ${loadError.message}` : "Não foi possível carregar a biblioteca. Verifique a ligação e tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { void loadPhotos(); }, [loadPhotos]);

  async function uploadFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length || isUploading) return;
    setError("");
    setFeedback("");
    setIsUploading(true);
    let uploaded = 0;
    let failed = 0;
    try {
      for (const [index, file] of files.entries()) {
        setUploadProgress(`A preparar ${index + 1} de ${files.length}: ${file.name}`);
        if (!file.type.startsWith("image/")) {
          failed += 1;
          setError(`${file.name}: apenas ficheiros de imagem são permitidos.`);
          continue;
        }
        if (file.size > MAX_FILE_SIZE) {
          failed += 1;
          setError(`${file.name}: o limite por fotografia é 20 MB.`);
          continue;
        }
        const category = categories.find((item) => item.id === uploadCategoryId && item.is_active) ?? categories.find((item) => item.is_active);
        if (!category) {
          failed += files.length - index;
          setError("Active pelo menos um capítulo antes de carregar fotografias.");
          break;
        }
        const extension = file.name.includes(".") ? file.name.split(".").pop()?.toLowerCase() : "jpg";
        const storagePath = `${category.slug}/${crypto.randomUUID()}.${extension || "jpg"}`;
        setUploadProgress(`A enviar ${index + 1} de ${files.length}: ${file.name}`);
        try {
          const uploadResult = await withTimeout(
            supabase.storage.from("wedding-photos").upload(storagePath, file, {
              cacheControl: "3600",
              contentType: file.type,
              upsert: false,
            }),
            90000,
          );
          if (uploadResult.error) throw uploadResult.error;

          setUploadProgress(`A registar ${index + 1} de ${files.length}: ${file.name}`);
          let width: number | null = null;
          let height: number | null = null;
          try {
            const bitmap = await createImageBitmap(file);
            width = bitmap.width;
            height = bitmap.height;
            bitmap.close();
          } catch {
            // Image dimensions are optional metadata.
          }
          const { error: insertError } = await supabase.from("gallery_photos").insert({
            category_id: category.id,
            title: file.name.replace(/\\.[^.]+$/, ""),
            description: null,
            storage_path: storagePath,
            original_filename: file.name,
            mime_type: file.type,
            file_size: file.size,
            width,
            height,
            is_featured: false,
            is_published: false,
            sort_order: Math.floor(Date.now() / 1000) + index,
          });
          if (insertError) {
            await supabase.storage.from("wedding-photos").remove([storagePath]);
            throw insertError;
          }
          uploaded += 1;
        } catch (fileError) {
          failed += 1;
          console.error("Falha ao enviar fotografia:", file.name, fileError);
          const message = describeUploadError(fileError);
          setError(`${file.name}: ${message}`);
        }
      }
    } catch (unexpectedError) {
      console.error("Falha inesperada no carregamento:", unexpectedError);
      setError(describeUploadError(unexpectedError));
    } finally {
      setIsUploading(false);
      setUploadProgress("");
      await loadPhotos();
    }
    if (uploaded > 0) {
      setFeedback(`${uploaded} fotografia(s) adicionada(s) à biblioteca como não publicadas.${failed ? ` ${failed} ficheiro(s) não foram carregados.` : ""}`);
    } else if (failed > 0) {
      setError((current) => current || "Nenhuma fotografia foi carregada. Verifique a ligação e as permissões e tente novamente.");
    }
  }

  function beginEdit(photo: PhotoWithUrl) {
    setEditingId(photo.id);
    setDraftTitle(photo.title ?? "");
    setDraftDescription(photo.description ?? "");
    setDraftCategoryId(photo.category_id);
    setDraftPublished(photo.is_published);
    setDraftFeatured(photo.is_featured);
    setError("");
    setFeedback("");
  }

  async function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingId || !draftTitle.trim() || !draftCategoryId || isSaving) return;
    setIsSaving(true);
    setError("");
    const { error: updateError } = await supabase.from("gallery_photos").update({
      title: draftTitle.trim(),
      description: draftDescription.trim() || null,
      category_id: draftCategoryId,
      is_published: draftPublished,
      is_featured: draftFeatured,
    }).eq("id", editingId);
    if (updateError) {
      setError(`Não foi possível guardar as alterações: ${updateError.message}`);
    } else {
      setFeedback("Fotografia actualizada com sucesso.");
      setEditingId(null);
      await loadPhotos();
    }
    setIsSaving(false);
  }

  async function togglePublished(photo: PhotoWithUrl) {
    setError("");
    const { error: updateError } = await supabase.from("gallery_photos")
      .update({ is_published: !photo.is_published }).eq("id", photo.id);
    if (updateError) setError(`Não foi possível alterar a publicação: ${updateError.message}`);
    else {
      setFeedback(photo.is_published ? "Fotografia retirada da publicação." : "Fotografia marcada como publicada.");
      await loadPhotos();
    }
  }

  async function deletePhoto(photo: PhotoWithUrl) {
    if (!window.confirm(`Eliminar definitivamente “${photo.title || photo.original_filename}”?`)) return;
    setError("");
    const { error: deleteError } = await supabase.from("gallery_photos").delete().eq("id", photo.id);
    if (deleteError) {
      setError(`Não foi possível eliminar o registo: ${deleteError.message}`);
      return;
    }
    const { error: storageError } = await supabase.storage.from("wedding-photos").remove([photo.storage_path]);
    if (storageError) setError("O registo foi eliminado, mas o ficheiro ficou no armazenamento. Contacte o suporte técnico para limpeza.");
    else setFeedback("Fotografia eliminada.");
    await loadPhotos();
  }

  return (
    <section className="mt-8 overflow-hidden border border-[#ded9cc] bg-[#fbfaf6]">
      <div className="flex flex-col gap-4 border-b border-[#e7e2d7] px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[#8a7448]">Arquivo visual</p>
          <h2 className="mt-1 font-display text-2xl">Biblioteca de fotografias</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#68756b]">Carregue imagens, organize-as por capítulo e controle o que fica visível no álbum.</p>
        </div>
        <div className="flex flex-col items-stretch gap-2 sm:items-end">
          <label className="text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-[#68756b]">Capítulo para o carregamento<select value={uploadCategoryId || categories.find((item) => item.is_active)?.id || ""} onChange={(event) => setUploadCategoryId(event.target.value)} className="mt-1 block h-9 w-full border border-[#d8d3c5] bg-white px-2 text-xs text-[#183b2e]">{categories.filter((item) => item.is_active).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={(event) => void uploadFiles(event)} />
          <button type="button" disabled={isUploading || categories.filter((item) => item.is_active).length === 0} onClick={() => inputRef.current?.click()} className="inline-flex h-11 items-center gap-2 bg-[#183b2e] px-5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#28543f] disabled:cursor-not-allowed disabled:opacity-50">
            {isUploading ? <LoaderCircle className="size-4 animate-spin" /> : <UploadCloud className="size-4" />}
            {isUploading ? "A carregar…" : "Carregar fotografias"}
          </button>
          <p className="mt-2 text-right text-[0.6rem] text-[#92998f]">JPG, PNG, WebP · máximo 20 MB por ficheiro</p>
        </div>
      </div>

      <div className="grid gap-4 p-6 sm:grid-cols-3">
        <div className="border border-[#e7e2d7] bg-white/70 p-4"><p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[#899187]">Na biblioteca</p><p className="mt-2 font-display text-3xl">{photos.length}</p></div>
        <div className="border border-[#e7e2d7] bg-white/70 p-4"><p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[#899187]">Publicadas</p><p className="mt-2 font-display text-3xl">{photos.filter((photo) => photo.is_published).length}</p></div>
        <div className="border border-[#e7e2d7] bg-white/70 p-4"><p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[#899187]">Capítulos activos</p><p className="mt-2 font-display text-3xl">{categories.filter((item) => item.is_active).length}</p></div>
      </div>

      {uploadProgress && <p role="status" className="mx-6 mb-4 text-xs text-[#8a7448]">{uploadProgress}</p>}
      {feedback && <p role="status" className="mx-6 mb-4 border-l-2 border-[#52765c] bg-[#52765c]/5 px-3 py-2 text-xs text-[#42634b]">{feedback}</p>}
      {error && <p role="alert" className="mx-6 mb-4 border-l-2 border-[#a65d4e] bg-[#a65d4e]/5 px-3 py-2 text-xs text-[#8b493d]">{error}</p>}

      {editingId && (
        <form onSubmit={(event) => void saveEdit(event)} className="mx-6 mb-6 border border-[#d8d3c5] bg-[#f5f3ec] p-5">
          <div className="mb-4 flex items-center justify-between"><h3 className="font-display text-xl">Editar fotografia</h3><button type="button" onClick={() => setEditingId(null)} aria-label="Fechar edição" className="p-1"><X className="size-4" /></button></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs text-[#68756b]">Título<input required maxLength={120} value={draftTitle} onChange={(event) => setDraftTitle(event.target.value)} className="mt-2 h-10 w-full border border-[#d8d3c5] bg-white px-3 text-sm text-[#183b2e]" /></label>
            <label className="text-xs text-[#68756b]">Capítulo<select required value={draftCategoryId} onChange={(event) => setDraftCategoryId(event.target.value)} className="mt-2 h-10 w-full border border-[#d8d3c5] bg-white px-3 text-sm text-[#183b2e]">{categories.map((category) => <option key={category.id} value={category.id}>{category.name}{category.is_active ? "" : " (inactivo)"}</option>)}</select></label>
            <label className="text-xs text-[#68756b] sm:col-span-2">Descrição<textarea maxLength={500} rows={3} value={draftDescription} onChange={(event) => setDraftDescription(event.target.value)} className="mt-2 w-full border border-[#d8d3c5] bg-white px-3 py-2 text-sm text-[#183b2e]" /></label>
          </div>
          <div className="mt-4 flex flex-wrap gap-5 text-xs text-[#52675a]">
            <label className="flex items-center gap-2"><input type="checkbox" checked={draftPublished} onChange={(event) => setDraftPublished(event.target.checked)} /> Publicada no álbum</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={draftFeatured} onChange={(event) => setDraftFeatured(event.target.checked)} /> Destacar fotografia</label>
          </div>
          <div className="mt-5 flex gap-3"><button type="submit" disabled={isSaving || !draftTitle.trim()} className="h-10 bg-[#183b2e] px-4 text-[0.62rem] font-semibold uppercase tracking-[0.13em] text-white disabled:opacity-50">{isSaving ? "A guardar…" : "Guardar alterações"}</button><button type="button" onClick={() => setEditingId(null)} className="h-10 px-3 text-[0.62rem] font-semibold uppercase tracking-[0.13em] text-[#68756b]">Cancelar</button></div>
        </form>
      )}

      {isLoading ? <div className="flex justify-center py-16"><LoaderCircle className="size-6 animate-spin text-[#8a7448]" /></div> : photos.length === 0 ? (
        <div className="mx-6 mb-6 flex min-h-64 flex-col items-center justify-center border border-dashed border-[#cfc8b8] bg-[#f5f3ec] px-6 py-12 text-center">
          <ImagePlus className="size-8 text-[#8a7448]" /><h3 className="mt-4 font-display text-2xl">O espaço das vossas memórias</h3><p className="mt-2 max-w-md text-sm leading-6 text-[#788277]">Ainda não existem fotografias. Carregue as primeiras imagens para começar a construir o álbum.</p>
        </div>
      ) : (
        <div className="grid gap-4 px-6 pb-6 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <article key={photo.id} className="overflow-hidden border border-[#e7e2d7] bg-white">
              <div className="aspect-[4/3] bg-[#e9e6dc]">{photo.previewUrl ? <img src={photo.previewUrl} alt={photo.title || photo.original_filename} className="size-full object-cover" /> : <div className="flex size-full items-center justify-center text-xs text-[#899187]">Pré-visualização indisponível</div>}</div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate text-sm font-semibold text-[#183b2e]">{photo.title || photo.original_filename}</h3><p className="mt-1 text-[0.65rem] text-[#899187]">{categories.find((item) => item.id === photo.category_id)?.name ?? "Capítulo removido"}</p></div><span className={photo.is_published ? "shrink-0 text-[0.58rem] font-semibold uppercase text-[#52765c]" : "shrink-0 text-[0.58rem] font-semibold uppercase text-[#9a7562]"}>{photo.is_published ? "Publicada" : "Rascunho"}</span></div>
                {photo.description && <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#788277]">{photo.description}</p>}
                <div className="mt-4 flex flex-wrap gap-2 border-t border-[#eeeae1] pt-3">
                  <button type="button" onClick={() => beginEdit(photo)} className="inline-flex items-center gap-1.5 border border-[#d8d3c5] px-2.5 py-2 text-[0.58rem] font-semibold uppercase tracking-[0.08em] text-[#52675a]"><Pencil className="size-3" /> Editar</button>
                  <button type="button" onClick={() => void togglePublished(photo)} className="inline-flex items-center gap-1.5 border border-[#d8d3c5] px-2.5 py-2 text-[0.58rem] font-semibold uppercase tracking-[0.08em] text-[#52675a]">{photo.is_published ? <EyeOff className="size-3" /> : <Eye className="size-3" />}{photo.is_published ? "Retirar" : "Publicar"}</button>
                  <button type="button" onClick={() => void deletePhoto(photo)} className="ml-auto inline-flex items-center gap-1.5 border border-[#e6d5d0] px-2.5 py-2 text-[0.58rem] font-semibold uppercase tracking-[0.08em] text-[#9a5145]"><Trash2 className="size-3" /> Eliminar</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
