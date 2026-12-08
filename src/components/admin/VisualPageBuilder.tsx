import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CopyPlus,
  ExternalLink,
  Eye,
  EyeOff,
  GripVertical,
  Monitor,
  Plus,
  Redo2,
  Save,
  Send,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { CmsPage, PageSection, PageSectionType } from '../../types/cms';
import { compressImageToDataUrl } from '../../lib/imageUtils';
import { PageSectionRenderer } from '../PageSectionRenderer';

const COMPONENT_PALETTE: { type: PageSectionType; label: string; desc: string }[] = [
  { type: 'hero', label: 'Hero Banner', desc: 'Synced with active Hero Banner or custom text' },
  { type: 'rich_text', label: 'Text & CTA Block', desc: 'Heading, paragraph, and action button' },
  { type: 'services_grid', label: 'Services Grid', desc: '6 CYBER TRONIC interactive studio links' },
  { type: 'themes_showcase', label: 'LED Themes Grid', desc: 'Featured 31x12 & 19x6 themes showcase' },
  { type: 'effects_showcase', label: 'Effects Showcase', desc: 'Live canvas-animated pixel effects' },
  { type: 'products_grid', label: 'Shop Products Grid', desc: 'Featured LKR hardware cards with Cart button' },
  { type: 'projects_gallery', label: 'Project & Quote Split', desc: 'Spotlight installation + inquiry form' },
  { type: 'media_banner', label: 'Image + Text Banner', desc: '2-column editorial media highlight' },
  { type: 'video_embed', label: 'Video Section', desc: 'Embedded MP4/stream media showcase' },
  { type: 'gallery_grid', label: 'Image Gallery Grid', desc: 'Multi-card photo & project grid' },
  { type: 'testimonials', label: 'Testimonials', desc: 'Client quotes from Colombo & island-wide' },
  { type: 'contact_cta', label: 'Contact CTA Bar', desc: 'Direct Contact + WhatsApp Desk banner' },
];

function createDefaultSection(type: PageSectionType): PageSection {
  const id = `sec-${type}-${Date.now().toString(36)}`;
  const meta = COMPONENT_PALETTE.find((c) => c.type === type);
  return {
    id,
    type,
    label: meta?.label || type,
    visible: true,
    heading: meta?.label || 'New Section',
    subheading: 'CYBER TRONIC Engineering',
    body: 'Customize this section directly from the Visual Page Builder right-hand inspector.',
    ctaLabel: 'Explore',
    ctaUrl: '/shop',
    imageUrl: '/src/assets/images/project_architectural_led_1796721802386.jpg',
    paddingY: 'md',
    columns: 3,
    items:
      type === 'testimonials'
        ? [
            {
              id: `item-${Date.now()}`,
              title: 'Nishantha Perera',
              subtitle: 'Stage Production · Colombo',
              meta: 'Reliable 5V power distribution and instant SD playback on tour.',
            },
          ]
        : type === 'gallery_grid'
        ? [
            {
              id: `gal-${Date.now()}`,
              title: 'Stage LED Truss',
              subtitle: 'Colombo 03',
              imageUrl: '/src/assets/images/project_architectural_led_1796721802386.jpg',
            },
          ]
        : undefined,
  };
}

interface VisualPageBuilderProps {
  initialPageId?: string;
}

export const VisualPageBuilder: React.FC<VisualPageBuilderProps> = ({ initialPageId }) => {
  const { pages, media, savePage } = useApp();

  const [selectedPageId, setSelectedPageId] = useState<string>(initialPageId || pages[0]?.id || 'home');
  const [workingPage, setWorkingPage] = useState<CmsPage>(
    pages.find((p) => p.id === (initialPageId || pages[0]?.id)) ||
      pages[0] || {
        id: 'home',
        slug: 'home',
        title: 'CYBER TRONIC Home',
        description: 'Main landing page',
        seoTitle: 'CYBER TRONIC',
        seoDescription: 'LED systems Sri Lanka',
        status: 'published',
        sections: [],
      }
  );
  const [undoStack, setUndoStack] = useState<PageSection[][]>([]);
  const [redoStack, setRedoStack] = useState<PageSection[][]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    workingPage.sections[0]?.id || null
  );
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [draggedSectionIdx, setDraggedSectionIdx] = useState<number | null>(null);
  const [draggedPaletteType, setDraggedPaletteType] = useState<PageSectionType | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const [showNewPageForm, setShowNewPageForm] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');

  useEffect(() => {
    if (initialPageId) {
      setSelectedPageId(initialPageId);
    }
  }, [initialPageId]);

  useEffect(() => {
    const found = pages.find((p) => p.id === selectedPageId);
    if (found) {
      setWorkingPage(found);
      setUndoStack([]);
      setRedoStack([]);
      setSelectedSectionId(found.sections[0]?.id || null);
    }
  }, [selectedPageId, pages]);

  const commitSections = (nextSections: PageSection[]) => {
    setUndoStack((prev) => [...prev.slice(-19), workingPage.sections]);
    setRedoStack([]);
    setWorkingPage((prev) => ({ ...prev, sections: nextSections }));
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r, workingPage.sections]);
    setWorkingPage((p) => ({ ...p, sections: prev }));
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, workingPage.sections]);
    setWorkingPage((p) => ({ ...p, sections: next }));
  };

  const appendSection = (type: PageSectionType, insertAt?: number) => {
    const created = createDefaultSection(type);
    const next = [...workingPage.sections];
    if (typeof insertAt === 'number' && insertAt >= 0 && insertAt <= next.length) {
      next.splice(insertAt, 0, created);
    } else {
      next.push(created);
    }
    commitSections(next);
    setSelectedSectionId(created.id);
  };

  const moveSection = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= workingPage.sections.length) return;
    const next = [...workingPage.sections];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    commitSections(next);
  };

  const duplicateSection = (index: number) => {
    const src = workingPage.sections[index];
    const copy: PageSection = {
      ...src,
      id: `sec-${src.type}-${Date.now().toString(36)}`,
      label: `${src.label} (Copy)`,
    };
    const next = [...workingPage.sections];
    next.splice(index + 1, 0, copy);
    commitSections(next);
    setSelectedSectionId(copy.id);
  };

  const removeSection = (id: string) => {
    const next = workingPage.sections.filter((s) => s.id !== id);
    commitSections(next);
    if (selectedSectionId === id) {
      setSelectedSectionId(next[0]?.id || null);
    }
  };

  const updateSelectedSection = (patch: Partial<PageSection>) => {
    if (!selectedSectionId) return;
    const next = workingPage.sections.map((s) =>
      s.id === selectedSectionId ? { ...s, ...patch } : s
    );
    setWorkingPage((prev) => ({ ...prev, sections: next }));
  };

  const handleDropOnSection = (targetIndex: number) => {
    if (draggedPaletteType) {
      appendSection(draggedPaletteType, targetIndex);
      setDraggedPaletteType(null);
      return;
    }
    if (draggedSectionIdx !== null && draggedSectionIdx !== targetIndex) {
      const next = [...workingPage.sections];
      const [moved] = next.splice(draggedSectionIdx, 1);
      next.splice(targetIndex, 0, moved);
      commitSections(next);
      setDraggedSectionIdx(null);
    }
  };

  const handleSave = async (status: 'draft' | 'published') => {
    setSaving(true);
    setNotice('');
    try {
      const payload: CmsPage = { ...workingPage, status };
      await savePage(payload);
      setWorkingPage(payload);
      setNotice(status === 'published' ? 'Page published live to storefront.' : 'Draft saved to Firestore.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPageTitle.trim()) return;
    const slug = (newPageSlug.trim() || newPageTitle.trim())
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const created: CmsPage = {
      id: slug || `page-${Date.now()}`,
      slug: slug || `page-${Date.now()}`,
      title: newPageTitle.trim(),
      description: `Custom CMS page ${newPageTitle.trim()}`,
      seoTitle: `${newPageTitle.trim()} | CYBER TRONIC`,
      seoDescription: `${newPageTitle.trim()} — CYBER TRONIC Sri Lanka`,
      status: 'draft',
      sections: [createDefaultSection('rich_text')],
    };
    await savePage(created);
    setSelectedPageId(created.id);
    setShowNewPageForm(false);
    setNewPageTitle('');
    setNewPageSlug('');
  };

  const handleSectionImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 1280, 250_000);
      updateSelectedSection({ imageUrl: compressed.dataUrl });
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      e.target.value = '';
    }
  };

  const selectedSection = workingPage.sections.find((s) => s.id === selectedSectionId) || null;
  const previewPath =
    workingPage.slug === 'home' ? '/' : `/p/${workingPage.slug}`;

  return (
    <div className="flex flex-col gap-4">
      {/* Builder Toolbar */}
      <div className="p-3.5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedPageId}
            onChange={(e) => setSelectedPageId(e.target.value)}
            className="px-3 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-semibold"
          >
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} (/{p.slug === 'home' ? '' : `p/${p.slug}`}) · {p.status}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowNewPageForm((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> New Page
          </button>

          <a
            href={previewPath}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-light-outline dark:border-dark-outline text-xs font-medium"
          >
            <ExternalLink className="w-3 h-3" /> Open Route
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="p-1.5 rounded-full border border-light-outline dark:border-dark-outline disabled:opacity-40"
            title="Undo"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="p-1.5 rounded-full border border-light-outline dark:border-dark-outline disabled:opacity-40"
            title="Redo"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          <div className="inline-flex rounded-full border border-light-outline dark:border-dark-outline p-0.5">
            {([
              { id: 'desktop', icon: Monitor },
              { id: 'tablet', icon: Tablet },
              { id: 'mobile', icon: Smartphone },
            ] as const).map((d) => {
              const Icon = d.icon;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDevice(d.id)}
                  className={`p-1.5 rounded-full ${device === d.id ? 'bg-accent text-on-accent' : ''}`}
                  title={d.id}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold"
          >
            <Save className="w-3.5 h-3.5" /> Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('published')}
            className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-accent text-on-accent text-xs font-semibold"
          >
            <Send className="w-3.5 h-3.5" /> Publish Live
          </button>
        </div>
      </div>

      {showNewPageForm && (
        <form
          onSubmit={handleCreatePage}
          className="p-4 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-wrap items-end gap-3"
        >
          <label className="flex flex-col gap-1 flex-1 min-w-[200px]">
            <span className="text-xs font-semibold">Page Title</span>
            <input
              type="text"
              value={newPageTitle}
              onChange={(e) => setNewPageTitle(e.target.value)}
              placeholder="e.g. Custom Stage Solutions"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
          </label>
          <label className="flex flex-col gap-1 flex-1 min-w-[180px]">
            <span className="text-xs font-semibold">URL Slug (/p/slug)</span>
            <input
              type="text"
              value={newPageSlug}
              onChange={(e) => setNewPageSlug(e.target.value)}
              placeholder="custom-stage-solutions"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
            />
          </label>
          <button
            type="submit"
            className="px-4 py-2 rounded-full bg-accent text-on-accent text-xs font-semibold"
          >
            Create Page
          </button>
        </form>
      )}

      {notice && (
        <div className="px-4 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-xs font-medium">
          {notice}
        </div>
      )}

      {/* 3-Panel Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT PANEL: Component Library */}
        <aside className="lg:col-span-3 p-4 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3">
          <div>
            <h3 className="font-headline text-sm font-semibold">Component Library</h3>
            <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Drag onto the canvas or click + to append.
            </p>
          </div>
          <div className="flex flex-col gap-2 max-h-[68vh] overflow-y-auto pr-1">
            {COMPONENT_PALETTE.map((comp) => (
              <div
                key={comp.type}
                draggable
                onDragStart={() => {
                  setDraggedPaletteType(comp.type);
                  setDraggedSectionIdx(null);
                }}
                onDragEnd={() => setDraggedPaletteType(null)}
                className="p-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface flex items-center justify-between gap-2 cursor-grab hover:border-accent transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{comp.label}</div>
                  <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {comp.desc}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => appendSection(comp.type)}
                  className="p-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container hover:bg-accent hover:text-on-accent shrink-0"
                  title={`Add ${comp.label}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </aside>

        {/* CENTER PANEL: Live Canvas */}
        <div className="lg:col-span-6 p-4 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>Canvas · {workingPage.sections.length} sections</span>
            <span>Drag sections to reorder</span>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (draggedPaletteType) {
                appendSection(draggedPaletteType);
                setDraggedPaletteType(null);
              }
            }}
            className={`mx-auto w-full transition-all rounded-md border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3 flex flex-col gap-3 max-h-[72vh] overflow-y-auto ${
              device === 'mobile' ? 'max-w-[390px]' : device === 'tablet' ? 'max-w-[768px]' : 'max-w-full'
            }`}
          >
            {workingPage.sections.length === 0 && (
              <div className="py-16 text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant border border-dashed border-light-outline dark:border-dark-outline rounded">
                Drop components here from the left panel to build this page.
              </div>
            )}

            {workingPage.sections.map((sec, idx) => {
              const isSelected = sec.id === selectedSectionId;
              return (
                <div
                  key={sec.id}
                  draggable
                  onDragStart={() => {
                    setDraggedSectionIdx(idx);
                    setDraggedPaletteType(null);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.stopPropagation();
                    handleDropOnSection(idx);
                  }}
                  onClick={() => setSelectedSectionId(sec.id)}
                  className={`rounded-md border p-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-accent ring-1 ring-accent bg-light-surface-container-low dark:bg-dark-surface-container-low'
                      : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/60'
                  } ${!sec.visible ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
                    <div className="flex items-center gap-2 min-w-0">
                      <GripVertical className="w-3.5 h-3.5 text-light-on-surface-variant cursor-grab shrink-0" />
                      <span className="font-mono text-[11px] uppercase px-1.5 py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container">
                        {sec.type}
                      </span>
                      <span className="text-xs font-semibold truncate">{sec.heading || sec.label}</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        className="p-1 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        className="p-1 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateSection(idx)}
                        className="p-1 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                        title="Duplicate"
                      >
                        <CopyPlus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next = workingPage.sections.map((s) =>
                            s.id === sec.id ? { ...s, visible: !s.visible } : s
                          );
                          commitSections(next);
                        }}
                        className="p-1 rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                        title={sec.visible ? 'Hide section' : 'Show section'}
                      >
                        {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSection(sec.id)}
                        className="p-1 rounded text-error hover:bg-error/10"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Live WYSIWYG scaled preview of this single section */}
                  <div className="pointer-events-none select-none overflow-hidden rounded">
                    <PageSectionRenderer sections={[{ ...sec, visible: true }]} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT PANEL: Section Properties */}
        <aside className="lg:col-span-3 p-4 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3">
          <h3 className="font-headline text-sm font-semibold">Section Settings</h3>
          {!selectedSection ? (
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Select a section in the canvas to edit its content, colors, buttons, and media.
            </p>
          ) : (
            <div className="flex flex-col gap-3 max-h-[68vh] overflow-y-auto pr-1">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold">Section Heading</span>
                <input
                  type="text"
                  value={selectedSection.heading}
                  onChange={(e) => updateSelectedSection({ heading: e.target.value })}
                  className="px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold">Subheading / Kicker</span>
                <input
                  type="text"
                  value={selectedSection.subheading || ''}
                  onChange={(e) => updateSelectedSection({ subheading: e.target.value })}
                  className="px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold">Body Copy</span>
                <textarea
                  rows={3}
                  value={selectedSection.body || ''}
                  onChange={(e) => updateSelectedSection({ body: e.target.value })}
                  className="px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold">CTA Label</span>
                  <input
                    type="text"
                    value={selectedSection.ctaLabel || ''}
                    onChange={(e) => updateSelectedSection({ ctaLabel: e.target.value })}
                    className="px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold">CTA Link</span>
                  <input
                    type="text"
                    value={selectedSection.ctaUrl || ''}
                    onChange={(e) => updateSelectedSection({ ctaUrl: e.target.value })}
                    className="px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
                  />
                </label>
              </div>

              {(selectedSection.type === 'hero' ||
                selectedSection.type === 'media_banner' ||
                selectedSection.type === 'rich_text') && (
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold">Section Image</span>
                    <label className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-light-outline dark:border-dark-outline text-[10px] cursor-pointer">
                      <Upload className="w-3 h-3" /> Upload
                      <input type="file" accept="image/*" onChange={handleSectionImageUpload} className="hidden" />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={selectedSection.imageUrl || ''}
                    onChange={(e) => updateSelectedSection({ imageUrl: e.target.value })}
                    placeholder="Image URL"
                    className="px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
                  />
                  {media.filter((m) => m.kind === 'image').length > 0 && (
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) updateSelectedSection({ imageUrl: e.target.value });
                      }}
                      className="px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
                    >
                      <option value="">Choose from Media Library…</option>
                      {media
                        .filter((m) => m.kind === 'image')
                        .map((m) => (
                          <option key={m.id} value={m.url}>
                            {m.name}
                          </option>
                        ))}
                    </select>
                  )}
                </div>
              )}

              {selectedSection.type === 'video_embed' && (
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold">Video URL (.mp4 / stream)</span>
                  <input
                    type="text"
                    value={selectedSection.videoUrl || ''}
                    onChange={(e) => updateSelectedSection({ videoUrl: e.target.value })}
                    placeholder="https://..."
                    className="px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
                  />
                </label>
              )}

              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold">Spacing (Padding Y)</span>
                  <select
                    value={selectedSection.paddingY || 'md'}
                    onChange={(e) =>
                      updateSelectedSection({ paddingY: e.target.value as PageSection['paddingY'] })
                    }
                    className="px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
                  >
                    <option value="sm">Compact</option>
                    <option value="md">Standard</option>
                    <option value="lg">Spacious</option>
                    <option value="xl">Extra Tall</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold">Custom Background</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="color"
                      value={selectedSection.backgroundColor || '#ffffff'}
                      onChange={(e) => updateSelectedSection({ backgroundColor: e.target.value })}
                      className="w-8 h-8 rounded border border-light-outline dark:border-dark-outline"
                    />
                    {selectedSection.backgroundColor && (
                      <button
                        type="button"
                        onClick={() => updateSelectedSection({ backgroundColor: undefined })}
                        className="text-[10px] underline"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </label>
              </div>

              {(selectedSection.type === 'testimonials' || selectedSection.type === 'gallery_grid') && (
                <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold">Repeater Items</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateSelectedSection({
                          items: [
                            ...(selectedSection.items || []),
                            {
                              id: `item-${Date.now()}`,
                              title: 'New Entry',
                              subtitle: 'Colombo Studio',
                              meta: 'Quality LED engineering and responsive support.',
                              imageUrl: '/src/assets/images/project_architectural_led_1796721802386.jpg',
                            },
                          ],
                        })
                      }
                      className="px-2 py-0.5 rounded-full bg-accent text-on-accent text-[10px] font-semibold"
                    >
                      + Add Item
                    </button>
                  </div>
                  {(selectedSection.items || []).map((item, itemIdx) => (
                    <div key={item.id} className="p-2 rounded border border-light-outline dark:border-dark-outline flex flex-col gap-1.5">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => {
                          const nextItems = [...(selectedSection.items || [])];
                          nextItems[itemIdx] = { ...item, title: e.target.value };
                          updateSelectedSection({ items: nextItems });
                        }}
                        placeholder="Title / Author"
                        className="px-2 py-1 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-[11px]"
                      />
                      <input
                        type="text"
                        value={item.subtitle || ''}
                        onChange={(e) => {
                          const nextItems = [...(selectedSection.items || [])];
                          nextItems[itemIdx] = { ...item, subtitle: e.target.value };
                          updateSelectedSection({ items: nextItems });
                        }}
                        placeholder="Subtitle / Role"
                        className="px-2 py-1 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-[11px]"
                      />
                      {selectedSection.type === 'testimonials' ? (
                        <textarea
                          rows={2}
                          value={item.meta || ''}
                          onChange={(e) => {
                            const nextItems = [...(selectedSection.items || [])];
                            nextItems[itemIdx] = { ...item, meta: e.target.value };
                            updateSelectedSection({ items: nextItems });
                          }}
                          placeholder="Quote text"
                          className="px-2 py-1 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-[11px]"
                        />
                      ) : (
                        <input
                          type="text"
                          value={item.imageUrl || ''}
                          onChange={(e) => {
                            const nextItems = [...(selectedSection.items || [])];
                            nextItems[itemIdx] = { ...item, imageUrl: e.target.value };
                            updateSelectedSection({ items: nextItems });
                          }}
                          placeholder="Image URL"
                          className="px-2 py-1 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-[11px] font-mono"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const nextItems = (selectedSection.items || []).filter((_, i) => i !== itemIdx);
                          updateSelectedSection({ items: nextItems });
                        }}
                        className="self-end text-[10px] text-error"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
