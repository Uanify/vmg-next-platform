import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Building2,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  ImagePlus,
  Pencil,
  Plus,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  Wand2,
  Wrench,
  X,
} from 'lucide-react';
import { useVmg, slugify } from '../context/VmgContext';
import { compressImageToDataUrl } from '../lib/imageUtils';
import type { BlogPost, JobPosition, ProjectItem, TeamMember } from '../data/vmgData';

type AdminTab = 'ai-blog' | 'team' | 'projects' | 'careers' | 'leads' | 'settings';

const DEFAULT_BLOG_CATEGORIES = [
  'Tilt-Up Concrete',
  'Structural Concrete',
  'Commercial Construction',
  'Structural Restoration',
  'Educational & Institutional',
];

function buildAutoKeywordsFromPrompt(prompt: string, category: string): string {
  const stopWords = new Set([
    'write', 'about', 'with', 'from', 'that', 'this', 'your', 'into', 'for', 'and', 'the',
    'are', 'why', 'how', 'top', 'blog', 'article', 'utah', 'commercial', 'construction',
  ]);
  const words = prompt
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 3 && !stopWords.has(w.toLowerCase()));
  const unique = Array.from(new Set(words)).slice(0, 4);
  const derived = [category, ...unique.map((w) => `${w} Utah`), 'VMG NeXT'];
  return Array.from(new Set(derived)).join(', ');
}

export function AdminDashboard() {
  const {
    settings,
    updateSettings,
    team,
    saveTeamMember,
    toggleTeamVisibility,
    reorderTeam,
    deleteTeamMember,
    blogs,
    saveBlogPost,
    deleteBlogPost,
    generateAndPublishAiBlog,
    projects,
    saveProject,
    deleteProject,
    services,
    saveService,
    jobs,
    saveJob,
    deleteJob,
    leads,
    updateLeadStatus,
    resetAllData,
    notify,
  } = useVmg();

  const [activeTab, setActiveTab] = useState<AdminTab>('ai-blog');

  // AI Blog Generator State
  const allTeamAuthors = [...team]
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .map((m) => ({
      id: m.id,
      value: `${m.name} · ${m.role}`,
      label: `${m.name} — ${m.role}${!m.visible ? ' (Hidden)' : ''}`,
    }));

  const [blogCategories, setBlogCategories] = useState<string[]>(() =>
    Array.from(new Set([...DEFAULT_BLOG_CATEGORIES, ...blogs.map((b) => b.category)]))
  );
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [blogSearchQuery, setBlogSearchQuery] = useState('');
  const [blogCategoryFilter, setBlogCategoryFilter] = useState('ALL');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiCategory, setAiCategory] = useState('Tilt-Up Concrete');
  const [aiTone, setAiTone] = useState('Executive & Technical (For General Contractors)');
  const [aiAuthor, setAiAuthor] = useState(
    allTeamAuthors[0]?.value || 'Victor Galvan · CEO'
  );
  const [aiCover, setAiCover] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [confirmDeleteBlog, setConfirmDeleteBlog] = useState<BlogPost | null>(null);
  const [blogEditorView, setBlogEditorView] = useState<'code' | 'preview'>('code');

  const openBlogEditor = (post: BlogPost) => {
    setEditingBlog({ ...post });
    setBlogEditorView('code');
  };

  const handleAddCategory = () => {
    const clean = newCategoryInput.trim();
    if (!clean) return;
    if (!blogCategories.includes(clean)) {
      setBlogCategories((prev) => [...prev, clean]);
      setAiCategory(clean);
      notify(`Category "${clean}" added.`, 'info');
    }
    setNewCategoryInput('');
  };

  const handleRemoveCategory = (cat: string) => {
    if (blogCategories.length <= 1) return;
    const next = blogCategories.filter((c) => c !== cat);
    setBlogCategories(next);
    if (aiCategory === cat) setAiCategory(next[0]);
  };

  const insertBlogHtmlBlock = (snippet: string) => {
    setEditingBlog((prev) =>
      prev
        ? {
            ...prev,
            contentHtml: `${prev.contentHtml.trimEnd()}\n${snippet}`,
          }
        : null
    );
  };

  // Team Member Editor Modal State
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [teamFilter, setTeamFilter] = useState<'ALL' | 'VISIBLE' | 'HIDDEN'>('ALL');
  const [teamDeptFilter, setTeamDeptFilter] = useState<string>('ALL');
  const [teamSearch, setTeamSearch] = useState<string>('');

  // Project Editor Modal State
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [projectSearch, setProjectSearch] = useState<string>('');
  const [projectMarketFilter, setProjectMarketFilter] = useState<string>('ALL');

  // Job Editor Modal State
  const [editingJob, setEditingJob] = useState<JobPosition | null>(null);
  const [jobSearch, setJobSearch] = useState<string>('');

  // Leads Filter State
  const [leadSearch, setLeadSearch] = useState<string>('');
  const [leadStatusFilter, setLeadStatusFilter] = useState<string>('ALL');

  // Unified Delete Confirmation Modal (Team, Projects, Jobs)
  const [confirmDeleteItem, setConfirmDeleteItem] = useState<{
    kind: 'team' | 'project' | 'job';
    id: string;
    label: string;
  } | null>(null);

  // Settings Draft State
  const [settingsDraft, setSettingsDraft] = useState(settings);

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onResult: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file);
      onResult(compressed);
      notify('Image compressed & optimized in browser ($0 storage cost).', 'info');
    } catch {
      notify('Could not process image file. Please select a valid PNG/JPG/WebP.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleRunAiBlog = async (autoPublish: boolean) => {
    if (!aiPrompt.trim()) {
      notify('Please enter a prompt or topic for the AI blog article.', 'error');
      return;
    }
    setAiGenerating(true);
    try {
      const autoKeywords = buildAutoKeywordsFromPrompt(aiPrompt, aiCategory);
      const generated = await generateAndPublishAiBlog({
        prompt: aiPrompt,
        category: aiCategory,
        tone: aiTone,
        keywords: autoKeywords,
        author: aiAuthor,
        coverImage: aiCover || undefined,
        autoPublish,
      });
      if (!autoPublish) {
        openBlogEditor(generated);
      }
    } finally {
      setAiGenerating(false);
    }
  };

  const sortedTeam = [...team]
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .filter((m) =>
      teamFilter === 'VISIBLE' ? m.visible : teamFilter === 'HIDDEN' ? !m.visible : true
    );

  const navGroups: Array<{
    group: string;
    items: Array<{
      id: AdminTab;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      count?: number | string;
    }>;
  }> = [
    {
      group: 'Content & AI',
      items: [
        { id: 'ai-blog' as AdminTab, label: 'AI Blog Studio', icon: Wand2, count: blogs.length },
        {
          id: 'team' as AdminTab,
          label: 'Team 360° Directory',
          icon: Users,
          count: `${team.filter((t) => t.visible).length}/${team.length}`,
        },
      ],
    },
    {
      group: 'Portfolio & Hiring',
      items: [
        { id: 'projects' as AdminTab, label: 'Projects & Services', icon: Building2, count: projects.length },
        { id: 'careers' as AdminTab, label: 'Careers ATS', icon: Briefcase, count: jobs.length },
      ],
    },
    {
      group: 'Operations',
      items: [
        { id: 'leads' as AdminTab, label: 'Estimating Leads CRM', icon: Wrench, count: leads.length },
        { id: 'settings' as AdminTab, label: 'Cloud & API Keys', icon: Settings },
      ],
    },
  ];
  const allNavItems = navGroups.flatMap((g) => g.items);
  const currentTabLabel = allNavItems.find((i) => i.id === activeTab)?.label || 'Workspace';

  return (
    <div className="vmg-admin-scope vmg-admin-shell">
      {/* DESKTOP JIRA-STYLE LEFT SIDEBAR RAIL */}
      <aside className="vmg-admin-rail hidden border-r border-white/10 bg-[#121216] text-white lg:flex">
        <div className="flex flex-col overflow-y-auto p-4">
          {/* Brand Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <Link to="/" className="flex items-center gap-2.5">
              <img src={settings.logoHeader} alt="VMG NeXT" className="h-7 w-auto" />
            </Link>
            <span className="rounded bg-[#E70000]/20 px-2 py-0.5 font-mono-code text-[10px] font-bold uppercase text-[#ff7676]">
              CMS
            </span>
          </div>

          {/* Grouped Workspace Links */}
          <nav className="mt-5 space-y-5" aria-label="Admin Workspace Navigation">
            {navGroups.map((grp) => (
              <div key={grp.group}>
                <div className="px-2.5 font-mono-code text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                  {grp.group}
                </div>
                <div className="mt-1.5 space-y-1">
                  {grp.items.map((t) => {
                    const Icon = t.icon;
                    const active = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        className={`flex min-h-[40px] w-full items-center justify-between rounded-lg px-2.5 text-left text-[13px] font-semibold transition ${
                          active
                            ? 'bg-[#E70000] text-white shadow-md shadow-[#E70000]/25'
                            : 'text-zinc-300 hover:bg-white/8 hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{t.label}</span>
                        </span>
                        {t.count !== undefined && (
                          <span
                            className={`ml-2 rounded-full px-2 py-0.5 font-mono-code text-[10px] ${
                              active ? 'bg-black/25 text-white' : 'bg-white/10 text-zinc-400'
                            }`}
                          >
                            {t.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>
      </aside>

      {/* RIGHT WORKSPACE COLUMN */}
      <div className="vmg-admin-workspace">
        {/* MOBILE & TABLET COMPACT BAR (< lg) */}
        <div className="vmg-admin-topbar vmg-admin-topbar-mobile border-b border-zinc-200 bg-[#121216] text-white lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <Link to="/">
                <img src={settings.logoHeader} alt="VMG NeXT" className="h-6 w-auto" />
              </Link>
              <span className="rounded bg-[#E70000]/20 px-2 py-0.5 font-mono-code text-[10px] font-bold uppercase text-[#ff7676]">
                Admin
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 font-mono-code text-[10px] font-semibold text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
              Sync Active
            </span>
          </div>

          {/* Mobile Horizontal Scrollable Pill Bar */}
          <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto border-t border-white/10 px-3 py-2">
            {allNavItems.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition ${
                    active ? 'bg-[#E70000] text-white' : 'bg-white/10 text-zinc-300'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                  {t.count !== undefined && (
                    <span className="rounded-full bg-black/25 px-1.5 py-0.5 font-mono-code text-[10px]">
                      {t.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* DESKTOP JIRA UTILITY TOPBAR (lg+) */}
        <div className="vmg-admin-topbar vmg-admin-topbar-desktop">
          <div className="flex items-center gap-2.5 text-sm">
            <span className="font-mono-code text-xs font-semibold text-zinc-400">
              VMG NeXT Workspace
            </span>
            <span className="text-zinc-300">/</span>
            <h1 className="font-heading text-base font-bold text-[#172B4D]">{currentTabLabel}</h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-mono-code text-[11px] font-semibold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              Cloud &amp; Local Sync Active
            </span>
            <Link
              to="/blog"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs font-bold text-zinc-700 transition hover:border-[#E70000] hover:text-[#E70000]"
            >
              <span>Preview /blog</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Main Workspace Container */}
        <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        {/* ====================================================================
            TAB 1: AI BLOG STUDIO & AUTO-PUBLISHER
            ==================================================================== */}
        {activeTab === 'ai-blog' && (
          <div className="grid gap-6 xl:grid-cols-12">
            {/* Left Column: AI Prompt Auto-Publisher + Category Manager */}
            <div className="space-y-6 xl:col-span-5">
              <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E70000]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E70000]">
                    <Wand2 className="h-3.5 w-3.5" /> AI Auto-Publisher
                  </span>
                  <span className="font-mono-code text-[11px] text-zinc-500">Auto Utah SEO</span>
                </div>

                <h2 className="mt-3 font-heading text-xl font-extrabold text-[#172B4D]">
                  Generate Blog from Prompt
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Describe the topic. Headings, Utah SEO keywords, and Schema markup are generated automatically from your prompt.
                </p>

                <div className="mt-4 space-y-4">
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-zinc-600">
                      Blog Prompt / Topic *
                    </span>
                    <textarea
                      rows={4}
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="e.g. Write a technical article about cast-in-place foundation walls for Salt Lake City commercial warehouses..."
                      className="w-full rounded-xl border border-zinc-300 bg-[#FAFBFC] p-3 text-sm text-[#172B4D] focus:border-[#E70000] focus:bg-white focus:outline-none"
                    />
                  </label>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-zinc-600">
                        Category
                      </span>
                      <select
                        value={aiCategory}
                        onChange={(e) => setAiCategory(e.target.value)}
                        className="min-h-[42px] w-full rounded-xl border border-zinc-300 bg-white px-3 text-xs font-semibold text-[#172B4D]"
                      >
                        {blogCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-zinc-600">
                        Editorial Tone
                      </span>
                      <select
                        value={aiTone}
                        onChange={(e) => setAiTone(e.target.value)}
                        className="min-h-[42px] w-full rounded-xl border border-zinc-300 bg-white px-3 text-xs font-semibold text-[#172B4D]"
                      >
                        <option value="Executive & Technical (For General Contractors)">
                          Executive &amp; Technical (For GCs)
                        </option>
                        <option value="Educational & Solution-Oriented (For Property Owners)">
                          Educational (For Property Owners)
                        </option>
                        <option value="Project Case Study & ROI Analysis">
                          Project Case Study &amp; ROI
                        </option>
                      </select>
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-zinc-600">
                      Author (All Team Members)
                    </span>
                    <select
                      value={aiAuthor}
                      onChange={(e) => setAiAuthor(e.target.value)}
                      className="min-h-[42px] w-full rounded-xl border border-zinc-300 bg-white px-3 text-xs font-semibold text-[#172B4D]"
                    >
                      {allTeamAuthors.map((a) => (
                        <option key={a.id} value={a.value}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  {/* Upload-only Cover Photo */}
                  <div>
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-zinc-600">
                      Cover Photo (Upload Only — Optional)
                    </span>
                    <div className="flex items-center gap-3 rounded-xl border border-dashed border-zinc-300 bg-[#FAFBFC] p-3">
                      {aiCover ? (
                        <img
                          src={aiCover}
                          alt="Uploaded cover"
                          className="h-14 w-20 shrink-0 rounded-lg border border-zinc-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-zinc-200/70 text-zinc-500">
                          <ImagePlus className="h-5 w-5" />
                        </div>
                      )}
                      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                        <label className="vmg-upload-btn rounded-xl bg-[#121216] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#E70000]">
                          <ImagePlus className="h-3.5 w-3.5" />
                          <span>{aiCover ? 'Replace Photo' : 'Upload Image'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, (url) => setAiCover(url))}
                            className="sr-only"
                          />
                        </label>
                        {aiCover && (
                          <button
                            type="button"
                            onClick={() => setAiCover('')}
                            className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-zinc-600 hover:border-rose-300 hover:text-rose-600"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <button
                      type="button"
                      disabled={aiGenerating}
                      onClick={() => handleRunAiBlog(true)}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#E70000] px-5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-[#E70000]/20 transition hover:bg-[#121216] disabled:opacity-50"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>{aiGenerating ? 'Publishing...' : 'Generate & Publish'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={aiGenerating}
                      onClick={() => handleRunAiBlog(false)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 text-xs font-bold text-[#172B4D] hover:border-[#E70000]"
                    >
                      <span>Review First</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Category Manager Card */}
              <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#172B4D]">
                    Manage Blog Categories ({blogCategories.length})
                  </h3>
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={newCategoryInput}
                    onChange={(e) => setNewCategoryInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCategory();
                      }
                    }}
                    placeholder="New category name..."
                    className="min-h-[38px] flex-1 rounded-xl border border-zinc-300 bg-[#FAFBFC] px-3 text-xs text-[#172B4D]"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="inline-flex h-[38px] items-center gap-1 rounded-xl bg-[#121216] px-3.5 text-xs font-bold text-white transition hover:bg-[#E70000]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {blogCategories.map((cat) => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-[#F4F5F7] px-3 py-1 text-[11px] font-semibold text-[#172B4D]"
                    >
                      <span>{cat}</span>
                      {blogCategories.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveCategory(cat)}
                          className="text-zinc-400 hover:text-[#E70000]"
                          title={`Remove ${cat}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Jira-Style Articles Table */}
            <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm xl:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
                <div>
                  <h3 className="font-heading text-base font-extrabold text-[#172B4D]">
                    Field Journal Articles ({blogs.length})
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Structured Jira-style article backlog synced to <code>/blog</code>.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={blogSearchQuery}
                    onChange={(e) => setBlogSearchQuery(e.target.value)}
                    placeholder="Filter articles..."
                    className="h-9 w-44 rounded-lg border border-zinc-300 bg-[#FAFBFC] px-3 text-xs text-[#172B4D]"
                  />
                  <select
                    value={blogCategoryFilter}
                    onChange={(e) => setBlogCategoryFilter(e.target.value)}
                    className="h-9 rounded-lg border border-zinc-300 bg-[#FAFBFC] px-2.5 text-xs font-semibold text-[#172B4D]"
                  >
                    <option value="ALL">All Categories</option>
                    {blogCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="divide-y divide-zinc-100">
                {blogs
                  .filter((b) => {
                    if (blogCategoryFilter !== 'ALL' && b.category !== blogCategoryFilter) return false;
                    const bq = blogSearchQuery.trim().toLowerCase();
                    if (!bq) return true;
                    return (
                      b.title.toLowerCase().includes(bq) ||
                      b.author.toLowerCase().includes(bq) ||
                      b.category.toLowerCase().includes(bq)
                    );
                  })
                  .map((post, idx) => (
                    <div
                      key={post.id}
                      className="flex flex-col gap-3 px-5 py-3.5 transition hover:bg-[#F8F9FB] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3.5">
                        <span className="hidden font-mono-code text-[11px] font-bold text-zinc-400 sm:inline">
                          BLOG-{String(idx + 1).padStart(2, '0')}
                        </span>
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          className="h-12 w-16 shrink-0 rounded-lg border border-zinc-200 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded bg-[#172B4D]/10 px-2 py-0.5 font-mono-code text-[10px] font-bold uppercase text-[#172B4D]">
                              {post.category}
                            </span>
                            {post.aiGenerated && (
                              <span className="inline-flex items-center gap-1 rounded bg-[#E70000]/10 px-2 py-0.5 text-[10px] font-bold text-[#E70000]">
                                <Sparkles className="h-2.5 w-2.5" /> AI
                              </span>
                            )}
                            <span className="font-mono-code text-[10.5px] text-zinc-400">
                              {post.publishedAt} · {post.readTime}
                            </span>
                          </div>
                          <h4 className="mt-1 truncate font-heading text-sm font-bold text-[#172B4D]">
                            {post.title}
                          </h4>
                          <div className="truncate text-[11px] text-zinc-500">
                            By {post.author}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-end gap-1.5">
                        <Link
                          to={`/blog/${post.slug}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 text-[11px] font-bold text-zinc-700 hover:border-zinc-400"
                          title="View live article"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openBlogEditor(post)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#121216] px-3 text-[11px] font-bold text-white transition hover:bg-[#E70000]"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteBlog(post)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-rose-600 transition hover:border-rose-300 hover:bg-rose-50"
                          title="Delete article"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 2: TEAM MEMBERS MANAGER 360° (Jira-Style Directory Table)
            ==================================================================== */}
        {activeTab === 'team' && (
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
              <div>
                <h2 className="font-heading text-lg font-extrabold text-[#172B4D]">
                  Team 360° Directory ({team.length})
                </h2>
                <p className="text-xs text-zinc-500">
                  Reorder, hide/unhide, and edit biographies without touching code.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={teamSearch}
                  onChange={(e) => setTeamSearch(e.target.value)}
                  placeholder="Search member or role..."
                  className="h-9 w-48 rounded-lg border border-zinc-300 bg-[#FAFBFC] px-3 text-xs text-[#172B4D]"
                />
                <select
                  value={teamDeptFilter}
                  onChange={(e) => setTeamDeptFilter(e.target.value)}
                  className="h-9 rounded-lg border border-zinc-300 bg-[#FAFBFC] px-2.5 text-xs font-semibold text-[#172B4D]"
                >
                  <option value="ALL">All Departments</option>
                  {Array.from(new Set(team.map((m) => m.department))).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <div className="flex rounded-lg border border-zinc-200 bg-[#F4F5F7] p-0.5 text-[11px] font-bold">
                  {(['ALL', 'VISIBLE', 'HIDDEN'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setTeamFilter(f)}
                      className={`rounded-md px-2.5 py-1 transition ${
                        teamFilter === f ? 'bg-[#172B4D] text-white' : 'text-zinc-600'
                      }`}
                    >
                      {f === 'ALL'
                        ? `All (${team.length})`
                        : f === 'VISIBLE'
                          ? `Visible (${team.filter((m) => m.visible).length})`
                          : `Hidden (${team.filter((m) => !m.visible).length})`}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEditingMember({
                      id: `tm-${Date.now()}`,
                      slug: '',
                      name: '',
                      role: '',
                      department: 'Operations & Restoration',
                      cardPhoto: 'https://vmgnext.com/wp-content/uploads/2025/10/VictorGalvanPreviewFinal.png',
                      detailPhoto: 'https://vmgnext.com/wp-content/uploads/2025/10/VictorFinal2.png',
                      bioPara1: '',
                      bioPara2: '',
                      visible: true,
                      orderIndex: team.length + 1,
                    })
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#E70000] px-3.5 text-xs font-bold text-white transition hover:bg-[#121216]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Member</span>
                </button>
              </div>
            </div>

            {/* Jira Column Header */}
            <div className="hidden grid-cols-12 items-center border-b border-zinc-200 bg-[#F4F5F7] px-5 py-2.5 font-mono-code text-[10.5px] font-bold uppercase tracking-wider text-[#5E6C84] md:grid">
              <div className="col-span-1">Order</div>
              <div className="col-span-4">Member</div>
              <div className="col-span-3">Department</div>
              <div className="col-span-2">Public Status</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            <div className="divide-y divide-zinc-100">
              {sortedTeam
                .filter((m) => {
                  if (teamDeptFilter !== 'ALL' && m.department !== teamDeptFilter) return false;
                  const tq = teamSearch.trim().toLowerCase();
                  if (!tq) return true;
                  return (
                    m.name.toLowerCase().includes(tq) ||
                    m.role.toLowerCase().includes(tq) ||
                    m.department.toLowerCase().includes(tq)
                  );
                })
                .map((member) => (
                  <div
                    key={member.id}
                    className={`grid grid-cols-1 gap-3 px-5 py-3 transition hover:bg-[#F8F9FB] md:grid-cols-12 md:items-center ${
                      !member.visible ? 'bg-zinc-50/70' : ''
                    }`}
                  >
                    <div className="flex items-center gap-1 md:col-span-1">
                      <button
                        type="button"
                        onClick={() => reorderTeam(member.id, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-500 hover:border-zinc-400 hover:text-[#172B4D]"
                        title="Move Up"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => reorderTeam(member.id, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-500 hover:border-zinc-400 hover:text-[#172B4D]"
                        title="Move Down"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="flex min-w-0 items-center gap-3 md:col-span-4">
                      <img
                        src={member.cardPhoto}
                        alt={member.name}
                        className="h-10 w-10 shrink-0 rounded-lg bg-zinc-900 object-cover object-top"
                      />
                      <div className="min-w-0">
                        <div className="truncate font-heading text-sm font-bold text-[#172B4D]">
                          {member.name}
                        </div>
                        <div className="truncate text-xs font-semibold text-[#E70000]">
                          {member.role}
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-3">
                      <span className="inline-flex rounded bg-[#172B4D]/8 px-2.5 py-1 font-mono-code text-[10.5px] font-semibold text-[#172B4D]">
                        {member.department}
                      </span>
                    </div>

                    <div className="md:col-span-2">
                      <button
                        type="button"
                        onClick={() => toggleTeamVisibility(member.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                          member.visible
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                        }`}
                        title="Click to toggle public visibility"
                      >
                        {member.visible ? (
                          <>
                            <Eye className="h-3 w-3" /> <span>Visible</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" /> <span>Hidden</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 md:col-span-2">
                      <Link
                        to={`/team-member-${member.slug}`}
                        className="inline-flex h-8 items-center justify-center rounded-lg border border-zinc-200 bg-white px-2.5 text-[11px] font-bold text-zinc-600 hover:border-zinc-400"
                        title="Open public bio"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setEditingMember(member)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#121216] px-2.5 text-[11px] font-bold text-white hover:bg-[#E70000]"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDeleteItem({
                            kind: 'team',
                            id: member.id,
                            label: `${member.name} (${member.role})`,
                          })
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-rose-600 hover:border-rose-300 hover:bg-rose-50"
                        title="Delete member"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 3: PROJECTS PORTFOLIO & SERVICES (Jira-Style Tables)
            ==================================================================== */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
                <div>
                  <h2 className="font-heading text-lg font-extrabold text-[#172B4D]">
                    Projects Portfolio ({projects.length})
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Manage built commercial concrete case studies, GCs, budgets, and uploaded photos.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={projectSearch}
                    onChange={(e) => setProjectSearch(e.target.value)}
                    placeholder="Search project or GC..."
                    className="h-9 w-48 rounded-lg border border-zinc-300 bg-[#FAFBFC] px-3 text-xs text-[#172B4D]"
                  />
                  <select
                    value={projectMarketFilter}
                    onChange={(e) => setProjectMarketFilter(e.target.value)}
                    className="h-9 rounded-lg border border-zinc-300 bg-[#FAFBFC] px-2.5 text-xs font-semibold text-[#172B4D]"
                  >
                    <option value="ALL">All Sectors</option>
                    <option value="Warehouse">Warehouse</option>
                    <option value="Multifamily Residential">Multifamily Residential</option>
                    <option value="Educational Facility">Educational Facility</option>
                    <option value="Hospitality">Hospitality</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProject({
                        id: `prj-${Date.now()}`,
                        number: String(projects.length + 1).padStart(2, '0'),
                        name: '',
                        market: 'Warehouse',
                        priceRange: '$250,000 – $400,000',
                        gc: '',
                        sqft: '25,000 SF',
                        description: '',
                        photos: ['https://vmgnext.com/wp-content/uploads/2025/07/tilt-up.png'],
                        visible: true,
                        orderIndex: projects.length + 1,
                      })
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#E70000] px-3.5 text-xs font-bold text-white hover:bg-[#121216]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Project</span>
                  </button>
                </div>
              </div>

              <div className="hidden grid-cols-12 items-center border-b border-zinc-200 bg-[#F4F5F7] px-5 py-2.5 font-mono-code text-[10.5px] font-bold uppercase tracking-wider text-[#5E6C84] md:grid">
                <div className="col-span-1">Key</div>
                <div className="col-span-4">Project</div>
                <div className="col-span-2">Sector</div>
                <div className="col-span-2">GC / Area</div>
                <div className="col-span-1">Budget</div>
                <div className="col-span-2 text-right">Actions</div>
              </div>

              <div className="divide-y divide-zinc-100">
                {projects
                  .filter((p) => {
                    if (projectMarketFilter !== 'ALL' && p.market !== projectMarketFilter) return false;
                    const pq = projectSearch.trim().toLowerCase();
                    if (!pq) return true;
                    return (
                      p.name.toLowerCase().includes(pq) ||
                      p.gc.toLowerCase().includes(pq) ||
                      p.market.toLowerCase().includes(pq)
                    );
                  })
                  .map((prj) => (
                    <div
                      key={prj.id}
                      className="grid grid-cols-1 gap-3 px-5 py-3 transition hover:bg-[#F8F9FB] md:grid-cols-12 md:items-center"
                    >
                      <div className="font-mono-code text-xs font-bold text-zinc-400 md:col-span-1">
                        PRJ-{prj.number}
                      </div>
                      <div className="flex min-w-0 items-center gap-3 md:col-span-4">
                        <img
                          src={prj.photos[0]}
                          alt={prj.name}
                          className="h-11 w-14 shrink-0 rounded-lg border border-zinc-200 object-cover"
                        />
                        <div className="min-w-0">
                          <div className="truncate font-heading text-sm font-bold text-[#172B4D]">
                            {prj.name}
                          </div>
                          <div className="text-[11px] text-zinc-500">
                            {prj.photos.length} photo{prj.photos.length === 1 ? '' : 's'}
                          </div>
                        </div>
                      </div>
                      <div className="md:col-span-2">
                        <span className="inline-flex rounded bg-[#172B4D]/8 px-2 py-0.5 font-mono-code text-[10px] font-bold text-[#172B4D]">
                          {prj.market}
                        </span>
                      </div>
                      <div className="text-xs text-zinc-600 md:col-span-2">
                        <div className="truncate font-semibold text-[#172B4D]">{prj.gc}</div>
                        <div className="text-[11px] text-zinc-500">{prj.sqft}</div>
                      </div>
                      <div className="font-mono-code text-[11px] font-bold text-[#E70000] md:col-span-1">
                        {prj.priceRange}
                      </div>
                      <div className="flex items-center justify-end gap-1.5 md:col-span-2">
                        <button
                          type="button"
                          onClick={() => setEditingProject(prj)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#121216] px-3 text-[11px] font-bold text-white hover:bg-[#E70000]"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDeleteItem({
                              kind: 'project',
                              id: prj.id,
                              label: prj.name,
                            })
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-rose-600 hover:border-rose-300 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Services Visibility Table */}
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
              <div className="border-b border-zinc-200 px-5 py-4">
                <h3 className="font-heading text-base font-extrabold text-[#172B4D]">
                  Construction Services Visibility ({services.length})
                </h3>
                <p className="text-xs text-zinc-500">
                  Toggle active services displayed on <code>/services</code> and homepage carousels.
                </p>
              </div>
              <div className="divide-y divide-zinc-100">
                {services.map((srv, idx) => (
                  <div
                    key={srv.id}
                    className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-[#F8F9FB]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-code text-xs font-bold text-zinc-400">
                        SRV-0{idx + 1}
                      </span>
                      <div>
                        <div className="font-heading text-sm font-bold text-[#172B4D]">
                          {srv.title}
                        </div>
                        <div className="text-[11px] text-zinc-500">
                          {srv.visible ? 'Visible on public site' : 'Hidden from public site'}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => saveService({ ...srv, visible: !srv.visible })}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                        srv.visible
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-zinc-200 text-zinc-700 hover:bg-zinc-300'
                      }`}
                    >
                      {srv.visible ? '● Active' : '○ Hidden'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 4: CAREERS & OPEN POSITIONS ATS (Jira-Style Table)
            ==================================================================== */}
        {activeTab === 'careers' && (
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
              <div>
                <h2 className="font-heading text-lg font-extrabold text-[#172B4D]">
                  Careers &amp; Hiring ATS ({jobs.length})
                </h2>
                <p className="text-xs text-zinc-500">
                  Manage open roles on <code>/careers</code> with Google Jobs structured schema.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  placeholder="Search position or city..."
                  className="h-9 w-48 rounded-lg border border-zinc-300 bg-[#FAFBFC] px-3 text-xs text-[#172B4D]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditingJob({
                      id: `job-${Date.now()}`,
                      title: '',
                      type: 'Full Time',
                      location: 'Salt Lake City, UT',
                      department: 'Field Operations',
                      description: '',
                      salaryRange: 'Competitive Pay + 401(k) Match + Medical',
                      visible: true,
                      datePosted: new Date().toISOString().slice(0, 10),
                    })
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#E70000] px-3.5 text-xs font-bold text-white hover:bg-[#121216]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Post Role</span>
                </button>
              </div>
            </div>

            <div className="hidden grid-cols-12 items-center border-b border-zinc-200 bg-[#F4F5F7] px-5 py-2.5 font-mono-code text-[10.5px] font-bold uppercase tracking-wider text-[#5E6C84] md:grid">
              <div className="col-span-1">Key</div>
              <div className="col-span-4">Position</div>
              <div className="col-span-3">Department &amp; City</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            <div className="divide-y divide-zinc-100">
              {jobs
                .filter((j) => {
                  const jq = jobSearch.trim().toLowerCase();
                  if (!jq) return true;
                  return (
                    j.title.toLowerCase().includes(jq) ||
                    j.location.toLowerCase().includes(jq) ||
                    j.department.toLowerCase().includes(jq)
                  );
                })
                .map((job, idx) => (
                  <div
                    key={job.id}
                    className="grid grid-cols-1 gap-3 px-5 py-3.5 transition hover:bg-[#F8F9FB] md:grid-cols-12 md:items-center"
                  >
                    <div className="font-mono-code text-xs font-bold text-zinc-400 md:col-span-1">
                      JOB-0{idx + 1}
                    </div>
                    <div className="min-w-0 md:col-span-4">
                      <div className="font-heading text-sm font-bold text-[#172B4D]">
                        {job.title}
                      </div>
                      <div className="line-clamp-1 text-xs text-zinc-500">{job.description}</div>
                    </div>
                    <div className="text-xs text-zinc-600 md:col-span-3">
                      <div className="font-semibold text-[#172B4D]">{job.department}</div>
                      <div className="text-[11px] text-zinc-500">
                        {job.location} · {job.type}
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <button
                        type="button"
                        onClick={() => saveJob({ ...job, visible: !job.visible })}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          job.visible
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-zinc-200 text-zinc-600'
                        }`}
                      >
                        {job.visible ? '● Hiring Active' : '○ Paused'}
                      </button>
                    </div>
                    <div className="flex items-center justify-end gap-1.5 md:col-span-2">
                      <button
                        type="button"
                        onClick={() => setEditingJob(job)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#121216] px-3 text-[11px] font-bold text-white hover:bg-[#E70000]"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDeleteItem({
                            kind: 'job',
                            id: job.id,
                            label: job.title,
                          })
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-rose-600 hover:border-rose-300 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 5: ESTIMATING LEADS CRM (Jira-Style Pipeline Table)
            ==================================================================== */}
        {activeTab === 'leads' && (
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
              <div>
                <h2 className="font-heading text-lg font-extrabold text-[#172B4D]">
                  Estimating Leads CRM ({leads.length})
                </h2>
                <p className="text-xs text-zinc-500">
                  Incoming preconstruction &amp; concrete quote inquiries synced from the public site.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  placeholder="Search contact or company..."
                  className="h-9 w-48 rounded-lg border border-zinc-300 bg-[#FAFBFC] px-3 text-xs text-[#172B4D]"
                />
                <select
                  value={leadStatusFilter}
                  onChange={(e) => setLeadStatusFilter(e.target.value)}
                  className="h-9 rounded-lg border border-zinc-300 bg-[#FAFBFC] px-2.5 text-xs font-semibold text-[#172B4D]"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="New">New Lead</option>
                  <option value="In Estimating">In Estimating</option>
                  <option value="Proposal Sent">Proposal Sent</option>
                </select>
              </div>
            </div>

            <div className="hidden grid-cols-12 items-center border-b border-zinc-200 bg-[#F4F5F7] px-5 py-2.5 font-mono-code text-[10.5px] font-bold uppercase tracking-wider text-[#5E6C84] md:grid">
              <div className="col-span-1">Key</div>
              <div className="col-span-3">Contact &amp; Company</div>
              <div className="col-span-3">Scope &amp; Location</div>
              <div className="col-span-2">Budget / Area</div>
              <div className="col-span-3 text-right">Pipeline Stage</div>
            </div>

            <div className="divide-y divide-zinc-100">
              {leads
                .filter((l) => {
                  if (leadStatusFilter !== 'ALL' && l.status !== leadStatusFilter) return false;
                  const lq = leadSearch.trim().toLowerCase();
                  if (!lq) return true;
                  return (
                    l.fullName.toLowerCase().includes(lq) ||
                    l.company.toLowerCase().includes(lq) ||
                    l.serviceType.toLowerCase().includes(lq)
                  );
                })
                .map((lead, idx) => (
                  <div
                    key={lead.id}
                    className="grid grid-cols-1 gap-3 px-5 py-3.5 transition hover:bg-[#F8F9FB] md:grid-cols-12 md:items-center"
                  >
                    <div className="font-mono-code text-xs font-bold text-zinc-400 md:col-span-1">
                      LEAD-0{idx + 1}
                    </div>
                    <div className="min-w-0 md:col-span-3">
                      <div className="font-heading text-sm font-bold text-[#172B4D]">
                        {lead.fullName}
                      </div>
                      <div className="truncate text-xs text-zinc-500">
                        {lead.company} · {lead.phone}
                      </div>
                      <div className="truncate font-mono-code text-[11px] text-zinc-400">
                        {lead.email}
                      </div>
                    </div>
                    <div className="min-w-0 md:col-span-3">
                      <div className="font-semibold text-xs text-[#172B4D]">{lead.serviceType}</div>
                      <div className="text-[11px] text-zinc-500">
                        {lead.projectLocation} · {lead.createdAt}
                      </div>
                      <div className="mt-0.5 line-clamp-1 text-[11px] italic text-zinc-500">
                        &ldquo;{lead.message}&rdquo;
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <div className="font-mono-code text-xs font-bold text-[#E70000]">
                        {lead.budgetRange}
                      </div>
                      <div className="text-[11px] text-zinc-500">{lead.estimatedSqft}</div>
                    </div>
                    <div className="flex items-center justify-end md:col-span-3">
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          updateLeadStatus(lead.id, e.target.value as typeof lead.status)
                        }
                        className="h-8 rounded-lg border border-zinc-300 bg-white px-2.5 text-xs font-bold text-[#172B4D]"
                      >
                        <option value="New">● New Lead</option>
                        <option value="In Estimating">◐ In Estimating</option>
                        <option value="Proposal Sent">✓ Proposal Sent</option>
                      </select>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 6: SITE SETTINGS, API KEYS & $0 CLOUD SAVINGS
            ==================================================================== */}
        {activeTab === 'settings' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
              <h2 className="font-heading text-2xl font-extrabold text-[#121214]">
                Company Settings, Estimating API &amp; AI Configuration
              </h2>
              <div className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold uppercase text-zinc-700">
                      Public Phone
                    </span>
                    <input
                      type="text"
                      value={settingsDraft.phone}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                      className="min-h-[44px] w-full rounded-xl border border-zinc-300 px-3.5 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-bold uppercase text-zinc-700">
                      General &amp; Estimating Email
                    </span>
                    <input
                      type="email"
                      value={settingsDraft.emailGeneral}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, emailGeneral: e.target.value })
                      }
                      className="min-h-[44px] w-full rounded-xl border border-zinc-300 px-3.5 text-sm"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="mb-1 block text-xs font-bold uppercase text-zinc-700">
                    Utah Headquarters Address
                  </span>
                  <input
                    type="text"
                    value={settingsDraft.address}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-zinc-300 px-3.5 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-bold uppercase text-[#E70000]">
                    Estimating Software API Key (Request Consultation Integration)
                  </span>
                  <input
                    type="text"
                    value={settingsDraft.estimatingApiKey}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, estimatingApiKey: e.target.value })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 font-mono-code text-xs"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-bold uppercase text-zinc-700">
                    Google Gemini AI API Key (Optional — Built-in Construction AI Engine active by default)
                  </span>
                  <input
                    type="password"
                    placeholder="AIzaSy... (Leave blank to use built-in $0 Construction AI Generator)"
                    value={settingsDraft.geminiApiKey}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, geminiApiKey: e.target.value })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-zinc-300 px-3.5 font-mono-code text-xs"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => updateSettings(settingsDraft)}
                  className="min-h-[48px] rounded-full bg-[#E70000] px-8 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-[#121214]"
                >
                  Save Configuration
                </button>
              </div>
            </div>

            {/* Right: Security Audit & Cost Reduction Summary */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-3xl bg-[#121214] p-7 text-white shadow-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-400">
                  <ShieldCheck className="h-4 w-4" /> Infrastructure &amp; Security Audit
                </span>
                <h3 className="mt-3 font-heading text-2xl font-extrabold">
                  Why This Replaces WordPress + SiteGround
                </h3>
                <ul className="mt-4 space-y-3 text-xs leading-relaxed text-zinc-300">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      <strong>$0 USD/Month Server Cost:</strong> Eliminates ~$360–$600/yr SiteGround hosting renewals using Google Firebase Spark &amp; GitHub/Edge CDN.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      <strong>Immune to PHP Backdoors:</strong> Completely eliminates the <code>updater.php</code> / <code>header.php</code> self-healing malware injection vulnerability found in WordPress.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      <strong>No More Broken HTML Comments:</strong> Hide/unhide team members, reorder profiles, and upload photos without breaking Swiper HTML or purging SG Cache.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ====================================================================
          MODAL: EDIT TEAM MEMBER
          ==================================================================== */}
      {editingMember && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingMember(null);
          }}
          className="fixed inset-0 z-[9995] flex items-center justify-center bg-[#0f0f12]/80 p-3 backdrop-blur-md sm:p-5"
        >
          <div className="vmg-modal-animate vmg-std-modal max-h-[92dvh] w-full max-w-2xl overflow-y-auto bg-white text-[#121214]">
            <div
              className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 text-white sm:px-7 sm:py-5"
              style={{
                background:
                  'radial-gradient(circle at 92% 20%, rgba(231, 0, 0, 0.24), transparent 55%), #141416',
              }}
            >
              <div>
                <span className="font-mono-code text-[10.5px] font-bold uppercase tracking-widest text-[#ff6b6b]">
                  Team Member 360°
                </span>
                <h3 className="mt-0.5 font-heading text-lg font-extrabold text-white sm:text-xl">
                  {editingMember.name ? `Edit ${editingMember.name}` : 'Add New Team Member'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                aria-label="Close team modal"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-zinc-200 transition hover:border-[#E70000] hover:bg-[#E70000] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5 sm:p-7">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Full Name *
                  </span>
                  <input
                    type="text"
                    value={editingMember.name}
                    onChange={(e) =>
                      setEditingMember({
                        ...editingMember,
                        name: e.target.value,
                        slug: editingMember.slug || slugify(e.target.value),
                      })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm font-medium text-[#121214]"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Role / Title *
                  </span>
                  <input
                    type="text"
                    value={editingMember.role}
                    onChange={(e) => setEditingMember({ ...editingMember, role: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm font-medium text-[#121214]"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Department
                  </span>
                  <select
                    value={editingMember.department}
                    onChange={(e) =>
                      setEditingMember({
                        ...editingMember,
                        department: e.target.value as TeamMember['department'],
                      })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm text-[#121214]"
                  >
                    <option value="Leadership">Leadership</option>
                    <option value="Operations & Restoration">Operations &amp; Restoration</option>
                    <option value="Estimating">Estimating</option>
                    <option value="Marketing & Business Dev">Marketing &amp; Business Dev</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Profile URL Slug
                  </span>
                  <input
                    type="text"
                    value={editingMember.slug}
                    onChange={(e) => setEditingMember({ ...editingMember, slug: slugify(e.target.value) })}
                    className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 font-mono-code text-xs text-[#121214]"
                  />
                </label>
              </div>

              {/* Card Photo & Detail Portrait Uploaders (Upload Only) */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3.5">
                  <span className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    1. Card Preview Photo (/team)
                  </span>
                  <div className="mt-2.5 flex items-center gap-3">
                    <img
                      src={editingMember.cardPhoto}
                      alt=""
                      className="h-16 w-14 shrink-0 rounded-xl bg-zinc-900 object-cover object-top"
                    />
                    <div className="min-w-0 flex-1">
                      <label className="vmg-upload-btn w-full rounded-xl bg-[#121214] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#E70000]">
                        <ImagePlus className="h-3.5 w-3.5" />
                        <span>Upload Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleImageUpload(e, (url) =>
                              setEditingMember({ ...editingMember, cardPhoto: url })
                            )
                          }
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3.5">
                  <span className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    2. Detail Biography Photo
                  </span>
                  <div className="mt-2.5 flex items-center gap-3">
                    <img
                      src={editingMember.detailPhoto || editingMember.cardPhoto}
                      alt=""
                      className="h-16 w-14 shrink-0 rounded-xl bg-zinc-900 object-cover object-top"
                    />
                    <div className="min-w-0 flex-1">
                      <label className="vmg-upload-btn w-full rounded-xl bg-[#121214] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#E70000]">
                        <ImagePlus className="h-3.5 w-3.5" />
                        <span>Upload Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleImageUpload(e, (url) =>
                              setEditingMember({ ...editingMember, detailPhoto: url })
                            )
                          }
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Biography Paragraph 1
                </span>
                <textarea
                  rows={3}
                  value={editingMember.bioPara1}
                  onChange={(e) => setEditingMember({ ...editingMember, bioPara1: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 bg-white p-3.5 text-sm leading-relaxed text-[#121214]"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Biography Paragraph 2
                </span>
                <textarea
                  rows={3}
                  value={editingMember.bioPara2}
                  onChange={(e) => setEditingMember({ ...editingMember, bioPara2: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 bg-white p-3.5 text-sm leading-relaxed text-[#121214]"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-4">
                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-[#121214]">
                  <input
                    type="checkbox"
                    checked={editingMember.visible}
                    onChange={(e) =>
                      setEditingMember({ ...editingMember, visible: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-[#E70000]"
                  />
                  <span>Visible on public Team page</span>
                </label>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingMember(null)}
                    className="min-h-[42px] rounded-full border border-zinc-300 bg-white px-5 text-xs font-bold text-zinc-700 transition hover:border-zinc-400 hover:bg-zinc-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!editingMember.name.trim()) return;
                      saveTeamMember(editingMember);
                      setEditingMember(null);
                    }}
                    className="min-h-[42px] rounded-full bg-[#E70000] px-7 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#E70000]/25 transition hover:bg-[#121214]"
                  >
                    Save Team Member
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: EDITORIAL BLOG COMPOSER & LIVE PREVIEW
          ==================================================================== */}
      {editingBlog && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingBlog(null);
          }}
          className="fixed inset-0 z-[9995] flex items-center justify-center bg-[#0f0f12]/80 p-3 backdrop-blur-md sm:p-5"
        >
          <div className="vmg-modal-animate vmg-std-modal flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden bg-white text-[#121214]">
            {/* Sticky Obsidian Studio Header */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 text-white sm:px-7 sm:py-5"
              style={{
                background:
                  'radial-gradient(circle at 92% 20%, rgba(231, 0, 0, 0.25), transparent 55%), #141416',
              }}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-code text-[10.5px] font-bold uppercase tracking-widest text-[#ff6b6b]">
                    Editorial &amp; SEO Blog Composer
                  </span>
                  {editingBlog.aiGenerated && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E70000]/25 px-2.5 py-0.5 text-[10px] font-bold text-[#ffdede]">
                      <Sparkles className="h-2.5 w-2.5" /> AI Generated Draft
                    </span>
                  )}
                </div>
                <h3 className="mt-0.5 font-heading text-lg font-extrabold text-white sm:text-xl">
                  {editingBlog.title ? editingBlog.title : 'Compose New Field Journal Article'}
                </h3>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="flex rounded-full border border-white/15 bg-white/5 p-1">
                  {(
                    [
                      { id: 'code', label: 'Editor' },
                      { id: 'preview', label: 'Live Preview' },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setBlogEditorView(mode.id)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                        blogEditorView === mode.id
                          ? 'bg-[#E70000] text-white shadow'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setEditingBlog(null)}
                  aria-label="Close blog modal"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-zinc-200 transition hover:border-[#E70000] hover:bg-[#E70000] hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body (Editor OR Live Preview) */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-7">
              {blogEditorView === 'preview' ? (
                <div className="mx-auto max-w-3xl space-y-6">
                  <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-[#141416]">
                    <img
                      src={editingBlog.coverImage}
                      alt={editingBlog.title}
                      className="h-64 w-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="rounded-full bg-[#E70000]/10 px-3 py-1 font-mono-code text-[11px] font-bold uppercase text-[#E70000]">
                      {editingBlog.category}
                    </span>
                    <h2 className="mt-3 font-heading text-2xl font-extrabold text-[#121214] sm:text-3xl">
                      {editingBlog.title || 'Untitled Article'}
                    </h2>
                    <p className="mt-1 text-xs text-zinc-500">
                      By {editingBlog.author} · {editingBlog.publishedAt} · {editingBlog.readTime}
                    </p>
                  </div>
                  <div className="vmg-blog-editor-preview rounded-2xl border border-zinc-200 bg-white p-6">
                    <div
                      className="vmg-blog-prose"
                      dangerouslySetInnerHTML={{ __html: editingBlog.contentHtml }}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="grid gap-5 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-8">
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                          Article Headline *
                        </span>
                        <input
                          type="text"
                          value={editingBlog.title}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditingBlog({
                              ...editingBlog,
                              title: val,
                              slug: editingBlog.slug ? editingBlog.slug : slugify(val),
                            });
                          }}
                          className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-4 text-sm font-bold text-[#121214]"
                        />
                      </label>

                      <div className="grid gap-3.5 sm:grid-cols-3">
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                            Category
                          </span>
                          <select
                            value={editingBlog.category}
                            onChange={(e) =>
                              setEditingBlog({ ...editingBlog, category: e.target.value })
                            }
                            className="min-h-[42px] w-full rounded-xl border border-zinc-300 bg-white px-3 text-xs font-semibold text-[#121214]"
                          >
                            {blogCategories.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                            {!blogCategories.includes(editingBlog.category) && (
                              <option value={editingBlog.category}>{editingBlog.category}</option>
                            )}
                          </select>
                        </label>
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                            Author (Team Member)
                          </span>
                          <select
                            value={editingBlog.author}
                            onChange={(e) =>
                              setEditingBlog({ ...editingBlog, author: e.target.value })
                            }
                            className="min-h-[42px] w-full rounded-xl border border-zinc-300 bg-white px-3 text-xs font-semibold text-[#121214]"
                          >
                            {allTeamAuthors.map((a) => (
                              <option key={a.id} value={a.value}>
                                {a.label}
                              </option>
                            ))}
                            {!allTeamAuthors.some((a) => a.value === editingBlog.author) && (
                              <option value={editingBlog.author}>{editingBlog.author}</option>
                            )}
                          </select>
                        </label>
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                            Publish Date
                          </span>
                          <input
                            type="date"
                            value={editingBlog.publishedAt}
                            onChange={(e) =>
                              setEditingBlog({ ...editingBlog, publishedAt: e.target.value })
                            }
                            className="min-h-[42px] w-full rounded-xl border border-zinc-300 bg-white px-3 text-xs text-[#121214]"
                          />
                        </label>
                      </div>

                      <label className="block">
                        <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                          Excerpt Summary
                        </span>
                        <textarea
                          rows={2}
                          value={editingBlog.excerpt}
                          onChange={(e) =>
                            setEditingBlog({ ...editingBlog, excerpt: e.target.value })
                          }
                          className="w-full rounded-xl border border-zinc-300 bg-white p-3 text-xs leading-relaxed text-[#121214]"
                        />
                      </label>
                    </div>

                    {/* Upload-only Cover Image Studio */}
                    <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-[#f8f9fb] p-4 lg:col-span-4">
                      <div>
                        <span className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                          Cover Photo (Upload Only)
                        </span>
                        <div className="mt-2.5 overflow-hidden rounded-xl border border-zinc-200 bg-[#141416]">
                          <img
                            src={editingBlog.coverImage}
                            alt={editingBlog.title || 'Article cover preview'}
                            className="h-44 w-full object-cover"
                          />
                        </div>
                      </div>
                      <label className="vmg-upload-btn mt-3 w-full rounded-xl bg-[#121214] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#E70000]">
                        <ImagePlus className="h-4 w-4" />
                        <span>Upload New Cover</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleImageUpload(e, (url) =>
                              setEditingBlog({ ...editingBlog, coverImage: url })
                            )
                          }
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Body HTML Editor */}
                  <div className="rounded-2xl border border-zinc-200 bg-[#f8f9fb] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-800">
                        Article Content
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: '+ H2 Section', code: '\n<h2>New Section Heading</h2>\n<p>Explain structural details and schedule impact...</p>' },
                          { label: '+ H3 Subhead', code: '\n<h3>Key Consideration</h3>' },
                          { label: '+ Quote', code: '\n<blockquote>"Disciplined preconstruction protects schedule velocity."</blockquote>' },
                          { label: '+ List', code: '\n<ul>\n  <li><strong>Precision:</strong> Engineered tolerances for commercial scopes.</li>\n</ul>' },
                        ].map((tool) => (
                          <button
                            key={tool.label}
                            type="button"
                            onClick={() => insertBlogHtmlBlock(tool.code)}
                            className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 font-mono-code text-[11px] font-bold text-[#121214] transition hover:border-[#E70000] hover:text-[#E70000]"
                          >
                            {tool.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows={11}
                      value={editingBlog.contentHtml}
                      onChange={(e) =>
                        setEditingBlog({ ...editingBlog, contentHtml: e.target.value })
                      }
                      className="mt-3 min-h-[260px] w-full rounded-xl border border-zinc-300 bg-white p-4 font-mono-code text-xs leading-relaxed text-[#121214]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Bottom Action Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50 px-5 py-4 sm:px-7">
              <div className="font-mono-code text-[11px] text-zinc-500">
                Slug: <code>/blog/{editingBlog.slug || slugify(editingBlog.title || 'new-article')}</code>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setEditingBlog(null)}
                  className="min-h-[42px] rounded-full border border-zinc-300 bg-white px-5 text-xs font-bold text-zinc-700 transition hover:bg-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!editingBlog.title.trim()) {
                      notify('Please enter an article headline before publishing.', 'error');
                      return;
                    }
                    saveBlogPost({
                      ...editingBlog,
                      slug: editingBlog.slug.trim() || slugify(editingBlog.title),
                    });
                    setEditingBlog(null);
                  }}
                  className="min-h-[42px] rounded-full bg-[#E70000] px-7 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#E70000]/25 transition hover:bg-[#121214]"
                >
                  Save &amp; Publish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE BLOG CONFIRMATION MODAL */}
      {confirmDeleteBlog && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmDeleteBlog(null);
          }}
          className="fixed inset-0 z-[9996] flex items-center justify-center bg-[#0f0f12]/80 p-4 backdrop-blur-md"
        >
          <div className="vmg-modal-animate vmg-std-modal w-full max-w-md bg-white p-6 text-[#121214]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-base font-extrabold text-[#121214]">
                  Delete Blog Article?
                </h3>
                <p className="text-xs text-zinc-500">
                  This action removes the article from <code>/blog</code>.
                </p>
              </div>
            </div>
            <p className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs font-semibold text-[#172B4D]">
              &ldquo;{confirmDeleteBlog.title}&rdquo;
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteBlog(null)}
                className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-xs font-bold text-zinc-700 hover:bg-zinc-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteBlogPost(confirmDeleteBlog.id);
                  setConfirmDeleteBlog(null);
                }}
                className="rounded-full bg-[#E70000] px-5 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: EDIT PROJECT
          ==================================================================== */}
      {editingProject && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingProject(null);
          }}
          className="fixed inset-0 z-[9995] flex items-center justify-center bg-[#0f0f12]/80 p-3 backdrop-blur-md sm:p-5"
        >
          <div className="vmg-modal-animate vmg-std-modal max-h-[92dvh] w-full max-w-2xl overflow-y-auto bg-white text-[#121214]">
            <div
              className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 text-white sm:px-7 sm:py-5"
              style={{
                background:
                  'radial-gradient(circle at 92% 20%, rgba(231, 0, 0, 0.24), transparent 55%), #141416',
              }}
            >
              <div>
                <span className="font-mono-code text-[10.5px] font-bold uppercase tracking-widest text-[#ff6b6b]">
                  Portfolio Case Study
                </span>
                <h3 className="mt-0.5 font-heading text-lg font-extrabold text-white sm:text-xl">
                  {editingProject.name || 'Add Featured Project'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                aria-label="Close project modal"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-zinc-200 transition hover:border-[#E70000] hover:bg-[#E70000] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5 sm:p-7">
              <div className="rounded-2xl border border-zinc-200 bg-[#f8f9fb] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-code text-[10.5px] font-bold uppercase text-[#E70000]">
                    Project Photos ({editingProject.photos.length}) — Upload Only
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="vmg-upload-btn rounded-xl bg-[#121214] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#E70000]">
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>Replace Cover</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          handleImageUpload(e, (url) => {
                            const nextPhotos = [...editingProject.photos];
                            nextPhotos[0] = url;
                            setEditingProject({ ...editingProject, photos: nextPhotos });
                          })
                        }
                        className="sr-only"
                      />
                    </label>
                    <label className="vmg-upload-btn rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-xs font-bold text-[#172B4D] transition hover:border-[#E70000]">
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          handleImageUpload(e, (url) =>
                            setEditingProject({
                              ...editingProject,
                              photos: [...editingProject.photos, url],
                            })
                          )
                        }
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {editingProject.photos.map((ph, pIdx) => (
                    <div key={pIdx} className="relative">
                      <img
                        src={ph}
                        alt=""
                        className="h-14 w-20 rounded-lg border border-zinc-200 object-cover"
                      />
                      {editingProject.photos.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProject({
                              ...editingProject,
                              photos: editingProject.photos.filter((_, i) => i !== pIdx),
                            })
                          }
                          className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white shadow"
                          title="Remove photo"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Project Name *
                  </span>
                  <input
                    type="text"
                    value={editingProject.name}
                    onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm font-medium text-[#121214]"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Market
                  </span>
                  <select
                    value={editingProject.market}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        market: e.target.value as ProjectItem['market'],
                      })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm text-[#121214]"
                  >
                    <option value="Warehouse">Warehouse</option>
                    <option value="Multifamily Residential">Multifamily Residential</option>
                    <option value="Educational Facility">Educational Facility</option>
                    <option value="Hospitality">Hospitality</option>
                  </select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Concrete Budget
                  </span>
                  <input
                    type="text"
                    value={editingProject.priceRange}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, priceRange: e.target.value })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-[#121214]"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    General Contractor
                  </span>
                  <input
                    type="text"
                    value={editingProject.gc}
                    onChange={(e) => setEditingProject({ ...editingProject, gc: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-[#121214]"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Square Footage
                  </span>
                  <input
                    type="text"
                    value={editingProject.sqft}
                    onChange={(e) => setEditingProject({ ...editingProject, sqft: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-[#121214]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Scope Description
                </span>
                <textarea
                  rows={3}
                  value={editingProject.description}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-300 bg-white p-3.5 text-sm leading-relaxed text-[#121214]"
                />
              </label>

              <div className="flex justify-end gap-3 border-t border-zinc-200 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="min-h-[42px] rounded-full border border-zinc-300 bg-white px-5 text-xs font-bold text-zinc-700 transition hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!editingProject.name.trim()) return;
                    saveProject(editingProject);
                    setEditingProject(null);
                  }}
                  className="min-h-[42px] rounded-full bg-[#E70000] px-7 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#E70000]/25 transition hover:bg-[#121214]"
                >
                  Save Project
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: EDIT JOB POSITION
          ==================================================================== */}
      {editingJob && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingJob(null);
          }}
          className="fixed inset-0 z-[9995] flex items-center justify-center bg-[#0f0f12]/80 p-3 backdrop-blur-md sm:p-5"
        >
          <div className="vmg-modal-animate vmg-std-modal max-h-[92dvh] w-full max-w-xl overflow-y-auto bg-white text-[#121214]">
            <div
              className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 text-white sm:px-7 sm:py-5"
              style={{
                background:
                  'radial-gradient(circle at 92% 20%, rgba(231, 0, 0, 0.24), transparent 55%), #141416',
              }}
            >
              <div>
                <span className="font-mono-code text-[10.5px] font-bold uppercase tracking-widest text-[#ff6b6b]">
                  Careers &amp; Hiring ATS
                </span>
                <h3 className="mt-0.5 font-heading text-lg font-extrabold text-white sm:text-xl">
                  {editingJob.title || 'Post Open Position'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingJob(null)}
                aria-label="Close job modal"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-zinc-200 transition hover:border-[#E70000] hover:bg-[#E70000] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-5 sm:p-7">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Job Title *
                </span>
                <input
                  type="text"
                  value={editingJob.title}
                  onChange={(e) => setEditingJob({ ...editingJob, title: e.target.value })}
                  className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm font-medium text-[#121214]"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Location
                  </span>
                  <input
                    type="text"
                    value={editingJob.location}
                    onChange={(e) => setEditingJob({ ...editingJob, location: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-[#121214]"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Department
                  </span>
                  <input
                    type="text"
                    value={editingJob.department}
                    onChange={(e) => setEditingJob({ ...editingJob, department: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-[#121214]"
                  />
                </label>
              </div>
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Role Description
                </span>
                <textarea
                  rows={3}
                  value={editingJob.description}
                  onChange={(e) => setEditingJob({ ...editingJob, description: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 bg-white p-3.5 text-sm leading-relaxed text-[#121214]"
                />
              </label>
              <div className="flex justify-end gap-3 border-t border-zinc-200 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingJob(null)}
                  className="min-h-[42px] rounded-full border border-zinc-300 bg-white px-5 text-xs font-bold text-zinc-700 transition hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!editingJob.title.trim()) return;
                    saveJob(editingJob);
                    setEditingJob(null);
                  }}
                  className="min-h-[42px] rounded-full bg-[#E70000] px-7 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#E70000]/25 transition hover:bg-[#121214]"
                >
                  Save Position
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* UNIFIED DELETE CONFIRMATION MODAL (TEAM, PROJECTS, JOBS) */}
      {confirmDeleteItem && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmDeleteItem(null);
          }}
          className="fixed inset-0 z-[9996] flex items-center justify-center bg-[#0f0f12]/80 p-4 backdrop-blur-md"
        >
          <div className="vmg-modal-animate vmg-std-modal w-full max-w-md bg-white p-6 text-[#121214]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-base font-extrabold text-[#121214]">
                  Confirm Deletion
                </h3>
                <p className="text-xs text-zinc-500">
                  Are you sure you want to permanently delete this item?
                </p>
              </div>
            </div>
            <p className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs font-semibold text-[#172B4D]">
              &ldquo;{confirmDeleteItem.label}&rdquo;
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteItem(null)}
                className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-xs font-bold text-zinc-700 hover:bg-zinc-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmDeleteItem.kind === 'team') deleteTeamMember(confirmDeleteItem.id);
                  if (confirmDeleteItem.kind === 'project') deleteProject(confirmDeleteItem.id);
                  if (confirmDeleteItem.kind === 'job') deleteJob(confirmDeleteItem.id);
                  setConfirmDeleteItem(null);
                }}
                className="rounded-full bg-[#E70000] px-5 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
