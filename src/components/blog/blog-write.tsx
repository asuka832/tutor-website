import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Check,
  Eye,
  FileUp,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { BlogCategory, BlogPostRecord, BlogVisibility } from "@/lib/blog-content";
import type { BlogLink } from "@/lib/blog-links";
import { todayString } from "@/lib/blog-date";
import { compressBlogImage, formatBytes } from "@/lib/blog-image-compress";
import { parseMarkdownToBlocks } from "@/lib/blog-markdown";
import { BlogDateRuler } from "./blog-date-ruler";
import { BlogPhotoStack, groupBlogBlocks } from "./blog-photo-stack";
import { PostBlockRenderer } from "./blog-post-detail";
import { cn } from "@/lib/utils";

export function BlogWritePage() {
  const [authState, setAuthState] = useState<"checking" | "guest" | "authed">("checking");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<"compose" | "manage" | "links">("compose");
  const [posts, setPosts] = useState<BlogPostRecord[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [listError, setListError] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<BlogPostRecord | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);

  // Links management state
  const [links, setLinks] = useState<BlogLink[]>([]);
  const [loadingLinks, setLoadingLinks] = useState(false);
  const [linkName, setLinkName] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkDesc, setLinkDesc] = useState("");
  const [linkAvatar, setLinkAvatar] = useState("");
  const [linkBusy, setLinkBusy] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [deletingLinkId, setDeletingLinkId] = useState<string | null>(null);

  // Category management state
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categoryBusy, setCategoryBusy] = useState(false);
  const [categoryError, setCategoryError] = useState("");
  const [managingCategories, setManagingCategories] = useState(false);
  const [pendingDeleteCategory, setPendingDeleteCategory] = useState<string | null>(null);
  const [deleteCategoryError, setDeleteCategoryError] = useState("");

  // Composer fields
  const [editing, setEditing] = useState<BlogPostRecord | null>(null);
  const [summary, setSummary] = useState("");
  const editingSlug = editing?.slug;
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<BlogCategory>("");
  const [visibility, setVisibility] = useState<BlogVisibility>("public");
  const [tagsText, setTagsText] = useState("");
  const [date, setDate] = useState(todayString);
  const [markdown, setMarkdown] = useState("");
  const [previewMode, setPreviewMode] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "ok" | "error";
    text: string;
    slug?: string;
  } | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const newCategoryInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const listRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    setPortalContainer(rootRef.current?.closest<HTMLElement>(".blog-garden") ?? null);
  }, [authState]);

  async function loadPosts() {
    listRequest.current?.abort();
    const controller = new AbortController();
    listRequest.current = controller;
    setLoadingPosts(true);
    setListError("");
    try {
      const res = await fetch("/api/blog/admin/posts", {
        cache: "no-store",
        signal: controller.signal,
      });
      if (res.status === 401) {
        setAuthState("guest");
        return;
      }
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (!Array.isArray(data.posts)) throw new Error();
      setPosts(data.posts);
      if (Array.isArray(data.categories)) {
        const nextCategories = data.categories.filter(
          (item: unknown): item is string => typeof item === "string" && item.trim().length > 0,
        );
        setCategories(nextCategories);
        setCategory((prev) => prev || nextCategories[0] || "");
      }
    } catch {
      if (!controller.signal.aborted) setListError("暂时无法读取文章，请重试。");
    } finally {
      if (!controller.signal.aborted) setLoadingPosts(false);
    }
  }

  useEffect(() => {
    fetch("/api/tutoring/admin/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { authenticated: false }))
      .then((data: { authenticated?: boolean }) => {
        if (data.authenticated) {
          setAuthState("authed");
          void loadPosts();
          void loadLinks();
        } else {
          setAuthState("guest");
        }
      })
      .catch(() => setAuthState("guest"));
  }, []);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!password.trim() || authBusy) return;
    setAuthBusy(true);
    setAuthError("");
    try {
      const res = await fetch("/api/tutoring/admin/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        authenticated?: boolean;
        error?: string;
      };
      if (res.ok && data.authenticated) {
        setPassword("");
        setAuthState("authed");
        void loadPosts();
        void loadLinks();
      } else {
        setAuthError(data.error ?? "口令不正确");
      }
    } catch {
      setAuthError("网络异常，请重试");
    } finally {
      setAuthBusy(false);
    }
  }

  async function loadLinks() {
    setLoadingLinks(true);
    setLinkError("");
    try {
      const res = await fetch("/api/blog/links", { cache: "no-store" });
      if (!res.ok) throw new Error("加载友链失败");
      const data = (await res.json()) as { links?: BlogLink[] };
      setLinks(data.links ?? []);
    } catch (err) {
      setLinkError(err instanceof Error ? err.message : "加载友链失败");
    } finally {
      setLoadingLinks(false);
    }
  }

  async function handleAddLink(e: FormEvent) {
    e.preventDefault();
    if (linkBusy) return;
    setLinkBusy(true);
    setLinkError("");
    try {
      const res = await fetch("/api/blog/admin/links", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: linkName.trim(),
          url: linkUrl.trim(),
          description: linkDesc.trim(),
          avatarUrl: linkAvatar.trim() || null,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        link?: BlogLink;
        error?: string;
      };
      if (!res.ok || !data.link) {
        setLinkError(data.error ?? "添加友链失败");
        return;
      }
      setLinks((prev) => [...prev, data.link!]);
      setLinkName("");
      setLinkUrl("");
      setLinkDesc("");
      setLinkAvatar("");
    } catch {
      setLinkError("网络异常，请重试");
    } finally {
      setLinkBusy(false);
    }
  }

  async function handleDeleteLink(id: string) {
    if (deletingLinkId) return;
    setDeletingLinkId(id);
    setLinkError("");
    try {
      const res = await fetch(`/api/blog/admin/links?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setLinkError(data.error ?? "删除友链失败");
        return;
      }
      setLinks((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setLinkError("网络异常，请重试");
    } finally {
      setDeletingLinkId(null);
    }
  }

  async function handleLogout() {
    listRequest.current?.abort();
    await fetch("/api/tutoring/admin/session", { method: "DELETE" }).catch(() => {});
    setPendingDelete(null);
    setDeleteError("");
    setPendingDeleteCategory(null);
    setDeleteCategoryError("");
    setManagingCategories(false);
    setAddingCategory(false);
    setNewCategoryName("");
    setCategoryError("");
    setAuthState("guest");
    setPosts([]);
    setCategories([]);
    resetComposer([]);
    setTab("compose");
  }

  function resetComposer(nextCategories: readonly string[] = categories) {
    setEditing(null);
    setSummary("");
    setTitle("");
    setCategory(nextCategories[0] ?? "");
    setVisibility("public");
    setTagsText("");
    setDate(todayString());
    setMarkdown("");
    setPreviewMode(false);
    setStatusMessage(null);
  }

  function startEdit(post: BlogPostRecord) {
    setEditing(post);
    setSummary(post.summary);
    setTitle(post.title);
    setCategory(post.category);
    setVisibility(post.visibility === "private" ? "private" : "public");
    setTagsText(post.tags.join(" "));
    setDate(post.date);
    setMarkdown(post.markdown);
    setPreviewMode(false);
    setStatusMessage(null);
    setTab("compose");
  }

  function insertSnippet(snippet: string) {
    const el = textareaRef.current;
    if (!el) {
      setMarkdown((prev) => (prev ? `${prev}\n\n${snippet}` : snippet));
      return;
    }
    const start = el.selectionStart ?? markdown.length;
    const end = el.selectionEnd ?? markdown.length;
    const next = markdown.slice(0, start) + snippet + markdown.slice(end);
    setMarkdown(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  }

  function insertBlockSnippet(blockText: string, selectionStart?: number, selectionEnd?: number) {
    const el = textareaRef.current;
    setMarkdown((prev) => {
      const start = selectionStart ?? el?.selectionStart ?? prev.length;
      const end = selectionEnd ?? el?.selectionEnd ?? prev.length;
      const before = prev.slice(0, start);
      const after = prev.slice(end);
      const prefix = !before ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
      const suffix = !after ? "\n" : after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n";
      const inserted = `${prefix}${blockText}${suffix}`;
      const nextPos = start + inserted.length;
      if (el) {
        requestAnimationFrame(() => {
          el.focus();
          el.setSelectionRange(nextPos, nextPos);
        });
      }
      return before + inserted + after;
    });
  }

  async function uploadAndInsertImages(files: File[]) {
    const candidates = files.filter(
      (f) => f.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|avif)$/i.test(f.name),
    );
    if (candidates.length === 0 || uploadingImages) return;

    const el = textareaRef.current;
    const start = el?.selectionStart;
    const end = el?.selectionEnd;

    setUploadingImages(true);
    setUploadProgressText(
      candidates.length > 1 ? `上传中 0/${candidates.length}…` : "压缩并上传中…",
    );
    setStatusMessage(null);

    const orderedSnippets: Array<string | null> = new Array(candidates.length).fill(null);
    const errors: string[] = [];
    let completed = 0;
    let totalOriginal = 0;
    let totalCompressed = 0;
    let anyCompressed = false;
    let authExpired = false;

    const CONCURRENCY = Math.min(3, candidates.length);
    let nextIndex = 0;

    async function worker() {
      while (!authExpired) {
        const idx = nextIndex++;
        if (idx >= candidates.length) return;
        const rawFile = candidates[idx];

        try {
          if (rawFile.size > 30 * 1024 * 1024) {
            errors.push(`「${rawFile.name || "图片"}」体积过大`);
            continue;
          }

          const compressed = await compressBlogImage(rawFile);
          if (compressed.file.size > 10 * 1024 * 1024) {
            errors.push(`「${rawFile.name || "图片"}」压缩后仍超过 10 MB`);
            continue;
          }

          const form = new FormData();
          form.append("file", compressed.file);
          form.append("visibility", visibility);

          const res = await fetch("/api/blog/admin/images", {
            method: "POST",
            body: form,
          });
          if (res.status === 401) {
            authExpired = true;
            setAuthState("guest");
            return;
          }
          const data = (await res.json().catch(() => ({}))) as {
            url?: string;
            alt?: string;
            error?: string;
          };
          if (!res.ok || !data.url) {
            errors.push(data.error ?? `「${rawFile.name || "图片"}」上传失败`);
            continue;
          }

          totalOriginal += compressed.originalSize;
          totalCompressed += compressed.compressedSize;
          if (compressed.didCompress) anyCompressed = true;

          const safeAlt = (data.alt ?? "").replace(/[\r\n[\]]/g, " ").trim();
          orderedSnippets[idx] = `![${safeAlt}](${data.url})`;
        } catch {
          errors.push(`「${rawFile.name || "图片"}」网络异常`);
        } finally {
          completed += 1;
          if (candidates.length > 1) {
            setUploadProgressText(`上传中 ${completed}/${candidates.length}…`);
          }
        }
      }
    }

    try {
      await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
      if (authExpired) return;

      const snippets = orderedSnippets.filter((s): s is string => s !== null);
      if (snippets.length > 0) {
        insertBlockSnippet(snippets.join("\n\n"), start, end);
      }

      const sizeNote =
        anyCompressed && totalCompressed < totalOriginal
          ? `（${formatBytes(totalOriginal)} → ${formatBytes(totalCompressed)}）`
          : "";

      if (errors.length > 0 && snippets.length > 0) {
        setStatusMessage({
          type: "error",
          text: `已插入 ${snippets.length} 张图片${sizeNote}，部分失败：${errors[0]}`,
        });
      } else if (errors.length > 0) {
        setStatusMessage({ type: "error", text: errors[0] });
      } else if (snippets.length > 0) {
        setStatusMessage({
          type: "ok",
          text:
            snippets.length === 1
              ? `图片已上传并插入正文${sizeNote}`
              : `已上传 ${snippets.length} 张图片并插入正文${sizeNote}`,
        });
      }
    } finally {
      setUploadingImages(false);
      setUploadProgressText("");
    }
  }

  function handleSelectImages(e: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (selected.length > 0) {
      void uploadAndInsertImages(selected);
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLTextAreaElement>) {
    const items = Array.from(e.clipboardData?.items ?? []);
    const imageFiles = items
      .filter((item) => item.kind === "file" && item.type.startsWith("image/"))
      .map((item) => item.getAsFile())
      .filter((file): file is File => file !== null);
    if (imageFiles.length === 0) return;
    e.preventDefault();
    void uploadAndInsertImages(imageFiles);
  }

  function handleDragOver(e: DragEvent<HTMLTextAreaElement>) {
    if (Array.from(e.dataTransfer?.types ?? []).includes("Files")) {
      e.preventDefault();
      if (!dragActive) setDragActive(true);
    }
  }

  function handleDragLeave() {
    if (dragActive) setDragActive(false);
  }

  function handleDrop(e: DragEvent<HTMLTextAreaElement>) {
    setDragActive(false);
    const files = Array.from(e.dataTransfer?.files ?? []);
    const hasImages = files.some(
      (f) => f.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|avif)$/i.test(f.name),
    );
    if (!hasImages) return;
    e.preventDefault();
    void uploadAndInsertImages(files);
  }

  async function handleImportFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const trimmed = text.trim();
      const lines = trimmed.split(/\r?\n/);
      // If first line is `# Title`, lift it into the title input
      if (!title.trim() && /^#\s+/.test(lines[0] ?? "")) {
        setTitle(lines[0].replace(/^#\s+/, "").trim());
        setMarkdown(lines.slice(1).join("\n").trim());
      } else {
        if (!title.trim()) {
          setTitle(file.name.replace(/\.(md|markdown|txt)$/i, ""));
        }
        setMarkdown(trimmed);
      }
      setStatusMessage({ type: "ok", text: `已导入「${file.name}」` });
    } catch {
      setStatusMessage({ type: "error", text: "读取文件失败" });
    } finally {
      e.target.value = "";
    }
  }

  async function handleAddCategory() {
    const trimmed = newCategoryName.trim();
    if (!trimmed || categoryBusy) return;
    if (trimmed === "全部") {
      setCategoryError("「全部」为系统保留名称");
      return;
    }
    setCategoryBusy(true);
    setCategoryError("");
    try {
      const res = await fetch("/api/blog/admin/categories", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      if (res.status === 401) {
        setAuthState("guest");
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        category?: string;
        categories?: string[];
        error?: string;
      };
      if (!res.ok || !Array.isArray(data.categories)) {
        setCategoryError(data.error ?? "添加分类失败，请重试");
        return;
      }
      setCategories(data.categories);
      setCategory(data.category ?? trimmed);
      setNewCategoryName("");
      setAddingCategory(false);
      setManagingCategories(false);
    } catch {
      setCategoryError("网络异常，添加分类失败");
    } finally {
      setCategoryBusy(false);
    }
  }

  function requestDeleteCategory(name: string) {
    if (categoryBusy) return;
    setDeleteCategoryError("");
    setPendingDeleteCategory(name);
  }

  function closeDeleteCategoryDialog() {
    if (categoryBusy) return;
    setPendingDeleteCategory(null);
    setDeleteCategoryError("");
  }

  async function confirmDeleteCategory() {
    const target = pendingDeleteCategory;
    if (!target || categoryBusy) return;
    setCategoryBusy(true);
    setDeleteCategoryError("");
    try {
      const res = await fetch("/api/blog/admin/categories", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: target }),
      });
      if (res.status === 401) {
        setPendingDeleteCategory(null);
        setAuthState("guest");
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        categories?: string[];
        error?: string;
      };
      if (!res.ok || !Array.isArray(data.categories)) {
        setDeleteCategoryError(data.error ?? "删除分类失败，请重试");
        return;
      }
      setCategories(data.categories);
      if (category === target) {
        setCategory(data.categories[0] ?? "");
      }
      if (data.categories.length === 0) {
        setManagingCategories(false);
      }
      setPendingDeleteCategory(null);
      setDeleteCategoryError("");
    } catch {
      setDeleteCategoryError("网络异常，请重试");
    } finally {
      setCategoryBusy(false);
    }
  }

  async function handlePublish(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !category.trim() || !markdown.trim() || submitting) return;
    setSubmitting(true);
    setStatusMessage(null);

    const tags = tagsText
      .split(/[,，\s]+/)
      .map((s) => s.replace(/^#/, "").trim())
      .filter(Boolean);

    try {
      const res = await fetch("/api/blog/admin/posts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          slug: editingSlug,
          updatedAt: editing?.updatedAt,
          summary,
          relatedTutoring: null,
          featured: editing?.featured ?? false,
          title: title.trim(),
          date,
          category,
          visibility,
          tags,
          markdown: markdown.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        post?: BlogPostRecord;
        error?: string;
      };
      if (res.status === 401) {
        setAuthState("guest");
        return;
      }
      if (!res.ok || !data.post) {
        setStatusMessage({ type: "error", text: data.error ?? "发布失败，请重试" });
        return;
      }

      void loadPosts();
      const savedSlug = data.post.slug;
      const wasEditing = Boolean(editingSlug);
      setEditing(data.post);
      setStatusMessage({
        type: "ok",
        text: wasEditing ? "已更新文章" : "发布成功",
        slug: savedSlug,
      });
    } catch {
      setStatusMessage({ type: "error", text: "网络异常，发布失败" });
    } finally {
      setSubmitting(false);
    }
  }

  function requestDelete(post: BlogPostRecord) {
    if (deleting) return;
    setDeleteError("");
    setPendingDelete(post);
  }

  function closeDeleteDialog() {
    if (deleting) return;
    setPendingDelete(null);
    setDeleteError("");
  }

  async function confirmDelete() {
    const post = pendingDelete;
    if (!post || deleting) return;
    setDeleting(post.slug);
    setDeleteError("");
    try {
      const res = await fetch(`/api/blog/admin/posts/${encodeURIComponent(post.slug)}`, {
        method: "DELETE",
        headers: { "x-post-updated-at": post.updatedAt },
      });
      if (res.status === 401) {
        setPendingDelete(null);
        setAuthState("guest");
        return;
      }
      if (!res.ok) {
        if (res.status === 409) {
          setDeleteError("文章已被修改或删除，已刷新列表。");
          void loadPosts();
        } else {
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          setDeleteError(data.error ?? "删除失败，请重试。");
        }
        return;
      }
      setPosts((prev) => prev.filter((p) => p.slug !== post.slug));
      if (editingSlug === post.slug) resetComposer();
      setPendingDelete(null);
      setDeleteError("");
    } catch {
      setDeleteError("网络异常，请重试或刷新列表确认结果。");
    } finally {
      setDeleting(null);
    }
  }

  if (authState === "checking") {
    return (
      <div className="mx-auto max-w-[680px] px-6 py-20 text-sm text-[var(--fg-muted)]">
        正在检查登录状态…
      </div>
    );
  }

  if (authState === "guest") {
    return (
      <div className="mx-auto max-w-[420px] px-6 py-20 sm:py-28">
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--fg-muted)]">
          <Lock className="size-3.5" />
          <span>WRITER</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[var(--fg-heading)]">写作台</h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          输入站长口令即可发布、编辑和删除文章。登录状态保留 7 天。
        </p>

        <form onSubmit={handleLogin} className="mt-7 space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="输入管理口令"
            autoComplete="current-password"
            className="w-full rounded-md border border-[var(--border-strong)] bg-transparent px-3.5 py-2.5 text-base text-[var(--fg-heading)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--fg-heading)] focus:outline-none"
          />

          {authError ? <p className="text-xs text-red-500">{authError}</p> : null}

          <button
            type="submit"
            disabled={authBusy || !password.trim()}
            className="w-full rounded-md bg-[var(--fg-heading)] py-2.5 text-sm font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {authBusy ? "验证中…" : "进入写作台"}
          </button>
        </form>
      </div>
    );
  }

  const previewBlocks = previewMode ? parseMarkdownToBlocks(markdown) : [];
  const displayedCategories =
    category && !categories.includes(category) ? [category, ...categories] : categories;
  const pendingCategoryPostCount = pendingDeleteCategory
    ? posts.filter((p) => p.category === pendingDeleteCategory).length
    : 0;

  return (
    <div ref={rootRef} className="mx-auto max-w-[680px] px-5 pt-8 pb-24 sm:px-6 sm:pt-12">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => setTab("compose")}
            className={cn(
              "text-sm transition-colors",
              tab === "compose"
                ? "font-semibold text-[var(--fg-heading)]"
                : "text-[var(--fg-muted)] hover:text-[var(--fg-heading)]",
            )}
          >
            {editingSlug ? "编辑文章" : "写新文章"}
          </button>
          <button
            type="button"
            disabled={submitting || !!deleting}
            onClick={() => {
              setTab("manage");
              void loadPosts();
            }}
            className={cn(
              "inline-flex items-baseline gap-1 text-sm transition-colors",
              tab === "manage"
                ? "font-semibold text-[var(--fg-heading)]"
                : "text-[var(--fg-muted)] hover:text-[var(--fg-heading)]",
            )}
          >
            <span>全部文章</span>
            <sup className="font-mono text-[10px] opacity-65 tabular-nums">
              {loadingPosts || listError ? "…" : posts.length}
            </sup>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab("links");
              void loadLinks();
            }}
            className={cn(
              "inline-flex items-center gap-1.5 text-sm transition-colors",
              tab === "links"
                ? "font-semibold text-[var(--fg-heading)]"
                : "text-[var(--fg-muted)] hover:text-[var(--fg-heading)]",
            )}
          >
            <span>友链</span>
            <sup className="font-mono text-[10px] opacity-65 tabular-nums">
              {loadingLinks ? "…" : links.length}
            </sup>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {editingSlug ? (
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                resetComposer();
                setTab("compose");
              }}
              className="inline-flex items-center gap-1 text-xs text-[var(--fg-muted)] hover:text-[var(--fg-heading)]"
            >
              <Plus className="size-3.5" />
              <span>新建</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 text-xs text-[var(--fg-muted)] hover:text-[var(--fg-heading)]"
          >
            <LogOut className="size-3.5" />
            <span>退出</span>
          </button>
        </div>
      </div>

      {tab === "compose" ? (
        <form onSubmit={handlePublish} className="mt-6 space-y-5">
          {/* Title */}
          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="文章标题…"
              required
              className="w-full border-b border-[var(--border-hairline)] bg-transparent pb-2.5 text-xl font-bold text-[var(--fg-heading)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--fg-heading)] focus:outline-none sm:text-2xl"
            />
          </div>

          {/* Category pills + Date + Import .md */}
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {displayedCategories.map((cat) => {
                  const active = category === cat;
                  const isSaved = categories.includes(cat);
                  if (managingCategories && isSaved) {
                    return (
                      <button
                        key={cat}
                        type="button"
                        disabled={categoryBusy}
                        onClick={() => requestDeleteCategory(cat)}
                        aria-label={`删除分类 ${cat}`}
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-2.5 py-1 text-xs text-[var(--danger-fg)] transition-colors hover:border-[var(--danger-fg)] disabled:opacity-40"
                      >
                        <span>{cat}</span>
                        <X className="size-3" />
                      </button>
                    );
                  }
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={cn(
                        "rounded-md border px-2.5 py-1 text-xs transition-colors",
                        active
                          ? "border-[var(--fg-heading)] bg-[var(--fg-heading)] text-[var(--bg-canvas)]"
                          : "border-[var(--border-hairline)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg-heading)]",
                      )}
                    >
                      {cat}
                    </button>
                  );
                })}

                {!managingCategories ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAddingCategory((prev) => !prev);
                      setCategoryError("");
                      requestAnimationFrame(() => newCategoryInputRef.current?.focus());
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-dashed border-[var(--border-strong)] px-2.5 py-1 text-xs text-[var(--fg-muted)] transition-colors hover:border-[var(--fg-heading)] hover:text-[var(--fg-heading)]"
                  >
                    <Plus className="size-3" />
                    <span>新分类</span>
                  </button>
                ) : null}

                {categories.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setManagingCategories((prev) => !prev);
                      setAddingCategory(false);
                      setCategoryError("");
                    }}
                    className={cn(
                      "rounded-md px-2 py-1 text-xs transition-colors",
                      managingCategories
                        ? "font-medium text-[var(--fg-heading)]"
                        : "text-[var(--fg-subtle)] hover:text-[var(--fg-heading)]",
                    )}
                  >
                    {managingCategories ? "完成" : "管理"}
                  </button>
                ) : null}
              </div>

              {addingCategory ? (
                <div className="flex flex-wrap items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5">
                  <input
                    ref={newCategoryInputRef}
                    type="text"
                    maxLength={24}
                    value={newCategoryName}
                    onChange={(e) => {
                      setNewCategoryName(e.target.value);
                      if (categoryError) setCategoryError("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void handleAddCategory();
                      } else if (e.key === "Escape") {
                        e.preventDefault();
                        setAddingCategory(false);
                        setNewCategoryName("");
                        setCategoryError("");
                      }
                    }}
                    placeholder="输入新分类名称（如：读书、摄影）"
                    aria-label="新分类名称"
                    className="min-w-0 flex-1 bg-transparent px-1.5 py-1 text-sm text-[var(--fg-heading)] placeholder:text-[var(--fg-subtle)] focus:outline-none"
                  />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={categoryBusy || !newCategoryName.trim()}
                      onClick={() => void handleAddCategory()}
                      className="rounded-md bg-[var(--fg-heading)] px-3 py-1.5 text-xs font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-90 disabled:opacity-40"
                    >
                      {categoryBusy ? "添加中…" : "添加"}
                    </button>
                    <button
                      type="button"
                      disabled={categoryBusy}
                      onClick={() => {
                        setAddingCategory(false);
                        setNewCategoryName("");
                        setCategoryError("");
                      }}
                      className="rounded-md border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs text-[var(--fg-muted)] hover:text-[var(--fg-heading)]"
                    >
                      取消
                    </button>
                  </div>
                  {categoryError ? (
                    <p role="alert" className="w-full px-1.5 text-xs text-[var(--danger-fg)]">
                      {categoryError}
                    </p>
                  ) : null}
                </div>
              ) : managingCategories ? (
                <p className="text-xs text-[var(--fg-muted)]">
                  点击任意分类即可删除；删除分类不会删除已发布的文章。
                </p>
              ) : !category && !loadingPosts ? (
                <p className="text-xs text-[var(--fg-muted)]">
                  还没有可用分类，请先点击「+ 新分类」添加一个。
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <BlogDateRuler value={date} onChange={setDate} container={portalContainer} />

              <div
                role="group"
                aria-label="文章可见性"
                className="inline-flex overflow-hidden rounded-md border border-[var(--border-hairline)] text-xs"
              >
                <button
                  type="button"
                  onClick={() => setVisibility("public")}
                  className={cn(
                    "px-2.5 py-1 transition-colors",
                    visibility === "public"
                      ? "bg-[var(--fg-heading)] text-[var(--bg-canvas)]"
                      : "text-[var(--fg-muted)] hover:text-[var(--fg-heading)]",
                  )}
                >
                  公开
                </button>
                <button
                  type="button"
                  onClick={() => setVisibility("private")}
                  className={cn(
                    "inline-flex items-center gap-1 border-l border-[var(--border-hairline)] px-2.5 py-1 transition-colors",
                    visibility === "private"
                      ? "bg-[var(--fg-heading)] text-[var(--bg-canvas)]"
                      : "text-[var(--fg-muted)] hover:text-[var(--fg-heading)]",
                  )}
                >
                  <Lock className="size-3" />
                  <span>私密</span>
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".md,.markdown,.txt,text/markdown,text/plain"
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] px-2.5 py-1 text-xs text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg-heading)]"
              >
                <FileUp className="size-3.5" />
                <span>导入 .md</span>
              </button>
            </div>
          </div>

          {/* Optional tags */}
          <div>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="标签（可选，空格或逗号分隔，如：笔记 Python）"
              className="w-full border-b border-[var(--border-hairline)] bg-transparent py-1.5 text-sm text-[var(--fg-body)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--fg-heading)] focus:outline-none"
            />
          </div>

          <input
            aria-label="文章摘要"
            type="text"
            maxLength={240}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="文章摘要（留空时从正文提取）"
            className="w-full border-b border-[var(--border-hairline)] bg-transparent py-1.5 text-sm text-[var(--fg-body)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--fg-heading)] focus:outline-none"
          />

          {/* Quick-insert toolbar + Preview switch */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => insertSnippet("\n## 小标题\n")}
                className="rounded border border-[var(--border-hairline)] px-2 py-1 font-mono text-[11px] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg-heading)]"
              >
                ## 标题
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("\n- ")}
                className="rounded border border-[var(--border-hairline)] px-2 py-1 font-mono text-[11px] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg-heading)]"
              >
                - 列表
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("\n> ")}
                className="rounded border border-[var(--border-hairline)] px-2 py-1 font-mono text-[11px] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg-heading)]"
              >
                &gt; 引用
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("\n```\n\n```\n")}
                className="rounded border border-[var(--border-hairline)] px-2 py-1 font-mono text-[11px] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg-heading)]"
              >
                代码块
              </button>
              <button
                type="button"
                onClick={() => insertSnippet("\n> [!NOTE] 提示\n> ")}
                className="rounded border border-[var(--border-hairline)] px-2 py-1 font-mono text-[11px] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg-heading)]"
              >
                提示框
              </button>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                multiple
                onChange={handleSelectImages}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingImages}
                onClick={() => imageInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] px-2 py-1 font-mono text-[11px] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg-heading)] disabled:opacity-50"
              >
                {uploadingImages ? (
                  <Loader2 className="size-3 animate-spin" />
                ) : (
                  <ImagePlus className="size-3" />
                )}
                <span>{uploadingImages ? uploadProgressText || "上传中…" : "图片"}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPreviewMode((p) => !p)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded border px-2.5 py-1 text-xs transition-colors",
                previewMode
                  ? "border-[var(--fg-heading)] text-[var(--fg-heading)]"
                  : "border-[var(--border-hairline)] text-[var(--fg-muted)] hover:text-[var(--fg-heading)]",
              )}
            >
              <Eye className="size-3.5" />
              <span>{previewMode ? "返回编辑" : "预览"}</span>
            </button>
          </div>

          {/* Body editor or preview */}
          {previewMode ? (
            <div className="min-h-[280px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              {previewBlocks.length > 0 ? (
                groupBlogBlocks(previewBlocks).map((block, idx) =>
                  block.type === "image-stack" ? (
                    <BlogPhotoStack key={idx} images={block.images} />
                  ) : (
                    <PostBlockRenderer key={idx} block={block} />
                  ),
                )
              ) : (
                <p className="text-sm text-[var(--fg-subtle)]">正文还是空的…</p>
              )}
            </div>
          ) : (
            <textarea
              ref={textareaRef}
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              onPaste={handlePaste}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              placeholder="直接写正文即可，支持普通分段、## 标题、- 列表、> 引用、代码块，也支持点击「图片」按钮、直接粘贴或拖拽上传图片…"
              required
              rows={12}
              className={cn(
                "w-full rounded-md border bg-[var(--bg-surface)] p-4 text-[15.5px] leading-[1.85] text-[var(--fg-heading)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--fg-heading)] focus:outline-none",
                dragActive
                  ? "border-dashed border-[var(--fg-heading)] bg-[var(--bg-hover)]"
                  : "border-[var(--border-hairline)]",
              )}
            />
          )}

          {/* Feedback banner */}
          {statusMessage ? (
            <div
              className={cn(
                "flex items-center justify-between gap-3 rounded-md border px-4 py-2.5 text-sm",
                statusMessage.type === "ok"
                  ? "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--fg-heading)]"
                  : "border-red-500/40 bg-red-500/5 text-red-500",
              )}
            >
              <span className="inline-flex items-center gap-1.5">
                {statusMessage.type === "ok" ? <Check className="size-4" /> : null}
                <span>{statusMessage.text}</span>
              </span>
              {statusMessage.slug ? (
                <Link
                  to="/posts/$slug"
                  params={{ slug: statusMessage.slug }}
                  className="garden-link inline-flex items-center gap-0.5 text-xs"
                >
                  <span>查看文章</span>
                  <ArrowUpRight className="size-3.5" />
                </Link>
              ) : null}
            </div>
          ) : null}

          {/* Submit */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={
                submitting ||
                uploadingImages ||
                !title.trim() ||
                !category.trim() ||
                !markdown.trim()
              }
              className="flex-1 rounded-md bg-[var(--fg-heading)] py-3 text-sm font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-90 disabled:opacity-40 sm:flex-none sm:px-8"
            >
              {submitting ? "保存中…" : editingSlug ? "保存修改" : "发布文章"}
            </button>

            {editingSlug ? (
              <button
                type="button"
                onClick={() => resetComposer()}
                className="rounded-md border border-[var(--border-hairline)] px-4 py-3 text-sm text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg-heading)]"
              >
                取消编辑
              </button>
            ) : null}
          </div>
        </form>
      ) : tab === "manage" ? (
        /* Manage all published posts */
        <div className="mt-6">
          {listError ? (
            <div role="alert" className="py-12 text-center text-sm text-[var(--fg-muted)]">
              <p>{listError}</p>
              <button type="button" onClick={loadPosts} className="garden-link mt-3">
                刷新列表
              </button>
            </div>
          ) : loadingPosts ? (
            <p className="py-12 text-center text-sm text-[var(--fg-muted)]">加载中…</p>
          ) : posts.length === 0 ? (
            <div className="py-14 text-center">
              <p className="text-sm text-[var(--fg-muted)]">还没有发布文章。</p>
              <button
                type="button"
                onClick={() => setTab("compose")}
                className="garden-link mt-4 inline-block text-sm"
              >
                去写第一篇
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-hairline)]">
              {posts.map((post) => (
                <li
                  key={post.slug}
                  className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-[15.5px] font-medium break-words text-[var(--fg-heading)]">
                      {post.title}
                      {post.visibility === "private" ? (
                        <Lock
                          aria-label="私密文章"
                          className="ml-1.5 inline-block size-3.5 -translate-y-px text-[var(--fg-muted)] opacity-60"
                        />
                      ) : null}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-[var(--fg-muted)]">
                      {post.date} · {post.category} · {post.readingTime}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 text-xs">
                    <Link
                      to="/posts/$slug"
                      params={{ slug: post.slug }}
                      className="inline-flex min-h-10 items-center gap-0.5 text-[var(--fg-muted)] hover:text-[var(--fg-heading)]"
                    >
                      <span>查看</span>
                      <ArrowUpRight className="size-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => startEdit(post)}
                      className="inline-flex min-h-10 items-center gap-1 text-[var(--fg-muted)] hover:text-[var(--fg-heading)]"
                    >
                      <Pencil className="size-3" />
                      <span>编辑</span>
                    </button>
                    <button
                      type="button"
                      disabled={!!deleting}
                      onClick={() => requestDelete(post)}
                      className="inline-flex min-h-10 items-center gap-1 text-[var(--fg-muted)] transition-colors hover:text-[var(--danger-fg)]"
                    >
                      <Trash2 className="size-3" />
                      <span>{deleting === post.slug ? "删除中…" : "删除"}</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        /* Manage friend links */
        <div className="mt-6 space-y-6">
          <form
            onSubmit={handleAddLink}
            className="grid gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]/60 p-4 sm:grid-cols-2"
          >
            <input
              type="text"
              required
              maxLength={40}
              value={linkName}
              onChange={(e) => setLinkName(e.target.value)}
              placeholder="站点名称 *"
              className="border-b border-[var(--border-hairline)] bg-transparent py-1.5 text-sm text-[var(--fg-heading)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--fg-heading)] focus:outline-none"
            />
            <input
              type="url"
              required
              maxLength={300}
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://example.com *"
              className="border-b border-[var(--border-hairline)] bg-transparent py-1.5 font-mono text-sm text-[var(--fg-heading)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--fg-heading)] focus:outline-none"
            />
            <input
              type="text"
              maxLength={120}
              value={linkDesc}
              onChange={(e) => setLinkDesc(e.target.value)}
              placeholder="一句话简介（可选）"
              className="border-b border-[var(--border-hairline)] bg-transparent py-1.5 text-sm text-[var(--fg-body)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--fg-heading)] focus:outline-none"
            />
            <input
              type="url"
              maxLength={300}
              value={linkAvatar}
              onChange={(e) => setLinkAvatar(e.target.value)}
              placeholder="头像图片 URL（可选）"
              className="border-b border-[var(--border-hairline)] bg-transparent py-1.5 font-mono text-sm text-[var(--fg-body)] placeholder:text-[var(--fg-subtle)] focus:border-[var(--fg-heading)] focus:outline-none"
            />
            <div className="flex items-center justify-between gap-3 pt-1 sm:col-span-2">
              {linkError ? (
                <p role="alert" className="text-xs text-[var(--danger-fg)]">
                  {linkError}
                </p>
              ) : (
                <Link
                  to="/links"
                  className="inline-flex items-center gap-1 text-xs text-[var(--fg-muted)] hover:text-[var(--fg-heading)]"
                >
                  <span>查看友链页</span>
                  <ArrowUpRight className="size-3" />
                </Link>
              )}
              <button
                type="submit"
                disabled={linkBusy}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--fg-heading)] px-4 text-xs font-medium text-[var(--bg-canvas)] transition-opacity hover:opacity-85 disabled:opacity-50"
              >
                {linkBusy ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
                <span>添加友链</span>
              </button>
            </div>
          </form>

          {loadingLinks ? (
            <p className="py-10 text-center text-sm text-[var(--fg-muted)]">加载中…</p>
          ) : links.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--fg-muted)]">
              还没有添加任何友链。
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border-hairline)]">
              {links.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--fg-heading)]">
                      {item.name}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-xs text-[var(--fg-muted)]">
                      {item.url}
                      {item.description ? ` · ${item.description}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-xs">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-0.5 text-[var(--fg-muted)] hover:text-[var(--fg-heading)]"
                    >
                      <span>访问</span>
                      <ArrowUpRight className="size-3" />
                    </a>
                    <button
                      type="button"
                      disabled={deletingLinkId === item.id}
                      onClick={() => void handleDeleteLink(item.id)}
                      className="inline-flex min-h-9 items-center gap-1 text-[var(--fg-muted)] transition-colors hover:text-[var(--danger-fg)]"
                    >
                      <Trash2 className="size-3" />
                      <span>{deletingLinkId === item.id ? "删除中…" : "删除"}</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <AlertDialog.Root
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) closeDeleteDialog();
        }}
      >
        <AlertDialog.Portal container={portalContainer ?? undefined}>
          <AlertDialog.Overlay
            onClick={closeDeleteDialog}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] duration-150 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
          />
          <AlertDialog.Content
            onEscapeKeyDown={(e) => {
              if (deleting) e.preventDefault();
            }}
            className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-[392px] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-5 text-[var(--fg-body)] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.32)] duration-150 focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:p-6"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger-fg)]">
                <Trash2 className="size-4" />
              </div>
              <div className="min-w-0">
                <AlertDialog.Title className="text-[15.5px] font-semibold tracking-tight text-[var(--fg-heading)]">
                  删除文章
                </AlertDialog.Title>
                <AlertDialog.Description className="mt-1 text-[13px] leading-relaxed text-[var(--fg-muted)]">
                  删除后将从站点永久移除，无法恢复。
                </AlertDialog.Description>
              </div>
            </div>

            {pendingDelete ? (
              <div className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5">
                <p className="text-sm font-medium break-words text-[var(--fg-heading)]">
                  {pendingDelete.title}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-[var(--fg-muted)]">
                  {pendingDelete.date} · {pendingDelete.category}
                </p>
              </div>
            ) : null}

            {deleteError ? (
              <p
                role="alert"
                className="mt-3 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3 py-2 text-xs text-[var(--danger-fg)]"
              >
                {deleteError}
              </p>
            ) : null}

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:justify-end">
              <AlertDialog.Cancel
                disabled={!!deleting}
                className="inline-flex h-10 items-center justify-center rounded-md border border-[var(--border-strong)] bg-transparent px-4 text-sm font-medium text-[var(--fg-heading)] transition-colors hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fg-heading)]/25 disabled:opacity-40"
              >
                取消
              </AlertDialog.Cancel>
              <button
                type="button"
                disabled={!!deleting}
                onClick={() => void confirmDelete()}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-[var(--danger-bg)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--danger-bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--danger-fg)]/40 disabled:opacity-55"
              >
                {deleting ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    <span>删除中…</span>
                  </>
                ) : (
                  <span>确认删除</span>
                )}
              </button>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>

      <AlertDialog.Root
        open={pendingDeleteCategory !== null}
        onOpenChange={(open) => {
          if (!open) closeDeleteCategoryDialog();
        }}
      >
        <AlertDialog.Portal container={portalContainer ?? undefined}>
          <AlertDialog.Overlay
            onClick={closeDeleteCategoryDialog}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] duration-150 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
          />
          <AlertDialog.Content
            onEscapeKeyDown={(e) => {
              if (categoryBusy) e.preventDefault();
            }}
            className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-[392px] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-5 text-[var(--fg-body)] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.32)] duration-150 focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:p-6"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger-fg)]">
                <Trash2 className="size-4" />
              </div>
              <div className="min-w-0">
                <AlertDialog.Title className="text-[15.5px] font-semibold tracking-tight text-[var(--fg-heading)]">
                  删除分类「{pendingDeleteCategory}」
                </AlertDialog.Title>
                <AlertDialog.Description className="mt-1 text-[13px] leading-relaxed text-[var(--fg-muted)]">
                  {pendingCategoryPostCount > 0
                    ? `当前有 ${pendingCategoryPostCount} 篇文章使用该分类。删除仅移除写作台快捷选项，不会删除已有文章。`
                    : "删除后该分类将从写作台选项中移除，随时可重新添加。"}
                </AlertDialog.Description>
              </div>
            </div>

            {deleteCategoryError ? (
              <p
                role="alert"
                className="mt-3 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3 py-2 text-xs text-[var(--danger-fg)]"
              >
                {deleteCategoryError}
              </p>
            ) : null}

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:justify-end">
              <AlertDialog.Cancel
                disabled={categoryBusy}
                className="inline-flex h-10 items-center justify-center rounded-md border border-[var(--border-strong)] bg-transparent px-4 text-sm font-medium text-[var(--fg-heading)] transition-colors hover:bg-[var(--bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fg-heading)]/25 disabled:opacity-40"
              >
                取消
              </AlertDialog.Cancel>
              <button
                type="button"
                disabled={categoryBusy}
                onClick={() => void confirmDeleteCategory()}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-[var(--danger-bg)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--danger-bg-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--danger-fg)]/40 disabled:opacity-55"
              >
                {categoryBusy ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    <span>删除中…</span>
                  </>
                ) : (
                  <span>确认删除</span>
                )}
              </button>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </div>
  );
}
