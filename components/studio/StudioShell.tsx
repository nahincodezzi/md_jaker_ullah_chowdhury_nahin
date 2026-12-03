'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { signOutAction } from '@/lib/auth/actions';
import {
  discardDraftsAction,
  enablePreviewAction,
  publishAction,
  reorderSectionsDraftAction,
} from '@/lib/actions/cms';
import type { StudioWorkspaceData } from '@/lib/db/studio-loader';
import { MediaPickerModal, type MediaLibraryRow } from './MediaPickerModal';
import { SortableList } from './SortableList';
import { PanelCard } from './StudioControls';
import {
  AboutEditor,
  ContactEditor,
  FooterEditor,
  HeaderNavEditor,
  HeroEditor,
  SiteSettingsEditor,
  ToolsBarEditor,
  type EditorSharedProps,
} from './SectionEditors';
import {
  BackupPanel,
  CvManagerPanel,
  EducationCertsEditor,
  ExperienceEditor,
  GalleryEditor,
  ProjectsEditor,
  RevisionsPanel,
  SkillsEditor,
  StlcEditor,
  TestRunnerEditor,
} from './ListEntityEditors';

type StudioTab =
  | 'dashboard'
  | 'site_settings'
  | 'header'
  | 'hero'
  | 'tools_bar'
  | 'about'
  | 'process'
  | 'skills'
  | 'experience'
  | 'work'
  | 'test_runner'
  | 'artifacts'
  | 'education'
  | 'contact'
  | 'footer'
  | 'media'
  | 'cv'
  | 'revisions'
  | 'backup';

const NAV_TABS: Array<{ id: StudioTab; label: string; group: string }> = [
  { id: 'dashboard', label: 'Dashboard & Sections', group: 'Workspace' },
  { id: 'site_settings', label: 'Site Settings & SEO', group: 'Sections' },
  { id: 'header', label: 'Header & Navigation', group: 'Sections' },
  { id: 'hero', label: 'Hero & Metrics', group: 'Sections' },
  { id: 'tools_bar', label: 'QA Tools Bar', group: 'Sections' },
  { id: 'about', label: 'About & Principles', group: 'Sections' },
  { id: 'process', label: 'STLC Methodology', group: 'Sections' },
  { id: 'skills', label: 'Skills Matrix', group: 'Sections' },
  { id: 'experience', label: 'Experience Timeline', group: 'Sections' },
  { id: 'work', label: 'Projects & Categories', group: 'Sections' },
  { id: 'test_runner', label: 'Live Test Runner', group: 'Sections' },
  { id: 'artifacts', label: 'QA Artifacts Gallery', group: 'Sections' },
  { id: 'education', label: 'Education & Certs', group: 'Sections' },
  { id: 'contact', label: 'Contact Section', group: 'Sections' },
  { id: 'footer', label: 'Footer Links', group: 'Sections' },
  { id: 'media', label: 'Media Library', group: 'Assets & Safety' },
  { id: 'cv', label: 'CV Manager', group: 'Assets & Safety' },
  { id: 'revisions', label: 'Revision History', group: 'Assets & Safety' },
  { id: 'backup', label: 'Backup & Restore', group: 'Assets & Safety' },
];

export function StudioShell({
  initialData,
  adminEmail,
}: {
  initialData: StudioWorkspaceData;
  adminEmail: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<StudioTab>('dashboard');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [studioLight, setStudioLight] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [mediaOverride, setMediaOverride] = useState<MediaLibraryRow[] | null>(null);
  const mediaList = mediaOverride ?? initialData.mediaList;

  const [pickerState, setPickerState] = useState<{
    open: boolean;
    aspectHint: '4:5' | '16:10' | 'free';
    onSelect: (media: MediaLibraryRow) => void;
  }>({ open: false, aspectHint: 'free', onSelect: () => {} });

  const [publishOpen, setPublishOpen] = useState(false);
  const [publishSummary, setPublishSummary] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [undoItem, setUndoItem] = useState<{ label: string; fn: () => Promise<void> } | null>(null);

  useEffect(() => {
    if (saveState !== 'saving') return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [saveState]);

  async function onRefresh() {
    router.refresh();
  }

  function handleSaveState(state: 'saving' | 'saved' | 'error', msg?: string) {
    setSaveState(state);
    setSaveError(msg ?? null);
  }

  function handleUndoRegister(label: string, fn: () => Promise<void>) {
    setUndoItem({ label, fn });
  }

  const draft = initialData.draft;

  if (!draft) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h1 className="text-lg font-semibold text-slate-100">Database Not Seeded Yet</h1>
          <p className="mt-2 text-xs text-slate-400">
            Run <code className="text-emerald-400">npm run db:seed</code> to populate initial draft &amp; published content.
          </p>
          <form action={signOutAction.bind(null, false)} className="mt-4">
            <button type="submit" className="rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-200">
              Sign out
            </button>
          </form>
        </div>
      </div>
    );
  }

  const sharedProps: EditorSharedProps = {
    draft,
    mediaList,
    onRefresh,
    onSaveState: handleSaveState,
    onUndoRegister: handleUndoRegister,
    onOpenMediaPicker: ({ aspectHint, onSelect }) => setPickerState({ open: true, aspectHint, onSelect }),
  };

  const latestRevision = initialData.revisions[0] ?? null;

  return (
    <div className={`min-h-screen ${studioLight ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100'}`}>
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/95 px-4 py-3 text-slate-100 backdrop-blur">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            aria-label="Toggle studio menu"
            className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs lg:hidden"
          >
            Menu
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold tracking-tight">Portfolio CMS Studio</span>
              <span className="rounded-full bg-emerald-950 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                {initialData.pendingChangesCount} pending table{initialData.pendingChangesCount === 1 ? '' : 's'}
              </span>
              {saveState === 'saving' && <span className="text-xs text-sky-400">Saving...</span>}
              {saveState === 'saved' && <span className="text-xs text-emerald-400">Draft saved</span>}
              {saveState === 'error' && <span className="text-xs text-red-400">{saveError || 'Error'}</span>}
            </div>
            <p className="text-[11px] text-slate-400">Signed in as {adminEmail}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStudioLight((v) => !v)}
            className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
          >
            {studioLight ? 'Dark Studio' : 'Light Studio'}
          </button>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
          >
            Live Site
          </a>
          <button
            type="button"
            onClick={async () => {
              const res = await enablePreviewAction();
              if (res.ok) window.open(res.previewUrl, '_blank', 'noopener,noreferrer');
            }}
            className="rounded-lg border border-sky-700 bg-sky-950/60 px-3 py-1.5 text-xs font-medium text-sky-200 hover:bg-sky-900/60"
          >
            Preview Draft
          </button>
          <button
            type="button"
            onClick={() => setPublishOpen(true)}
            className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            Publish Changes
          </button>
          <form action={signOutAction.bind(null, false)}>
            <button type="submit" className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[240px_1fr]">
        <aside
          className={`${
            drawerOpen ? 'block' : 'hidden'
          } border-r border-slate-800 bg-slate-900/70 p-3 text-slate-200 lg:block`}
        >
          <nav aria-label="CMS navigation" className="space-y-4">
            {['Workspace', 'Sections', 'Assets & Safety'].map((grp) => (
              <div key={grp}>
                <div className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">{grp}</div>
                <div className="space-y-0.5">
                  {NAV_TABS.filter((t) => t.group === grp).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setTab(item.id);
                        setDrawerOpen(false);
                      }}
                      className={`w-full rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                        tab === item.id
                          ? 'bg-emerald-600/20 font-semibold text-emerald-300'
                          : 'text-slate-300 hover:bg-slate-800/80'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <div className="border-t border-slate-800 pt-3">
              <form action={signOutAction.bind(null, true)}>
                <button
                  type="submit"
                  className="w-full rounded-lg border border-red-900/60 px-2.5 py-1.5 text-left text-xs text-red-300 hover:bg-red-950/60"
                >
                  Sign out all devices
                </button>
              </form>
            </div>
          </nav>
        </aside>

        <main className="min-w-0 p-4 md:p-6">
          {tab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-slate-100">
                  <div className="text-xs text-slate-400">Latest Published Snapshot</div>
                  <div className="mt-1 text-lg font-semibold text-emerald-400">
                    {latestRevision ? `v${latestRevision.version_number}` : 'Initial'}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    {latestRevision ? new Date(latestRevision.created_at).toLocaleString() : 'No revisions yet'}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-slate-100">
                  <div className="text-xs text-slate-400">Draft Status</div>
                  <div className="mt-1 text-lg font-semibold text-sky-400">
                    {initialData.pendingChangesCount === 0
                      ? 'Synced with Live'
                      : `${initialData.pendingChangesCount} Modified`}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await discardDraftsAction();
                        await onRefresh();
                      }}
                      className="rounded border border-amber-800 px-2.5 py-1 text-[11px] text-amber-300 hover:bg-amber-950/60"
                    >
                      Discard Unsaved Drafts
                    </button>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-slate-100">
                  <div className="text-xs text-slate-400">Content Inventory</div>
                  <div className="mt-1 text-sm text-slate-200">
                    {draft.projects.length} projects · {draft.runnerScenarios.length} test suites · {mediaList.length} media files
                  </div>
                </div>
              </div>

              <PanelCard title="Public Section Order (Drag to reorder)">
                <SortableList
                  items={draft.sections
                    .filter((s) => !['site_settings', 'header', 'footer'].includes(s.section_key))
                    .map((s) => ({ ...s, id: s.section_key }))}
                  onReorder={async (orderedKeys) => {
                    handleSaveState('saving');
                    await reorderSectionsDraftAction([
                      'site_settings',
                      'header',
                      ...orderedKeys,
                      'footer',
                    ]);
                    await onRefresh();
                    handleSaveState('saved');
                  }}
                  renderItem={(sec) => (
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-100">{sec.section_key}</span>
                      <span className={sec.is_visible ? 'text-emerald-400' : 'text-amber-400'}>
                        {sec.is_visible ? 'Visible' : 'Hidden'}
                      </span>
                    </div>
                  )}
                />
              </PanelCard>

              <PanelCard title="Recent Security & CMS Activity">
                <div className="space-y-1.5 font-mono text-xs">
                  {initialData.activityLog.map((ev) => (
                    <div key={ev.id} className="flex flex-wrap justify-between gap-2 rounded bg-slate-950 px-3 py-1.5 text-slate-300">
                      <span>
                        <strong className="text-emerald-400">{ev.event_type}</strong> · {ev.actor_email || 'unknown'} ·{' '}
                        {JSON.stringify(ev.metadata_json)}
                      </span>
                      <span className="text-slate-500">{new Date(ev.created_at).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'site_settings' && <SiteSettingsEditor {...sharedProps} />}
          {tab === 'header' && <HeaderNavEditor {...sharedProps} />}
          {tab === 'hero' && <HeroEditor {...sharedProps} />}
          {tab === 'tools_bar' && <ToolsBarEditor {...sharedProps} />}
          {tab === 'about' && <AboutEditor {...sharedProps} />}
          {tab === 'process' && <StlcEditor {...sharedProps} />}
          {tab === 'skills' && <SkillsEditor {...sharedProps} />}
          {tab === 'experience' && <ExperienceEditor {...sharedProps} />}
          {tab === 'work' && <ProjectsEditor {...sharedProps} rawScreenshots={initialData.rawProjectScreenshots} />}
          {tab === 'test_runner' && <TestRunnerEditor {...sharedProps} />}
          {tab === 'artifacts' && <GalleryEditor {...sharedProps} rawGalleryItems={initialData.rawGalleryItems} />}
          {tab === 'education' && <EducationCertsEditor {...sharedProps} />}
          {tab === 'contact' && <ContactEditor {...sharedProps} />}
          {tab === 'footer' && <FooterEditor {...sharedProps} />}
          {tab === 'media' && (
            <PanelCard
              title="Media Library"
              description="Upload images or SVG artifacts. Files referenced by projects, gallery, or hero cannot be deleted until replaced."
              actions={
                <button
                  type="button"
                  onClick={() => setPickerState({ open: true, aspectHint: 'free', onSelect: () => {} })}
                  className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white"
                >
                  Open Media Manager / Upload
                </button>
              }
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {mediaList.map((m) => (
                  <div key={m.id} className="rounded-lg border border-slate-800 bg-slate-950 p-2 text-xs text-slate-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.public_url} alt={m.alt_text} className="mb-2 h-28 w-full rounded object-cover" />
                    <div className="truncate font-semibold">{m.filename}</div>
                    <div className="truncate text-slate-400">{m.alt_text}</div>
                  </div>
                ))}
              </div>
            </PanelCard>
          )}
          {tab === 'cv' && <CvManagerPanel cvFiles={initialData.cvFiles} onRefresh={onRefresh} onSaveState={handleSaveState} />}
          {tab === 'revisions' && <RevisionsPanel revisions={initialData.revisions} onRefresh={onRefresh} onSaveState={handleSaveState} />}
          {tab === 'backup' && <BackupPanel onRefresh={onRefresh} onSaveState={handleSaveState} />}
        </main>
      </div>

      {undoItem && (
        <div className="fixed bottom-4 right-4 z-40 flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs text-slate-100 shadow-xl">
          <span>{undoItem.label}</span>
          <button
            type="button"
            onClick={async () => {
              await undoItem.fn();
              setUndoItem(null);
            }}
            className="font-semibold text-emerald-400 hover:underline"
          >
            Undo
          </button>
          <button type="button" onClick={() => setUndoItem(null)} className="text-slate-400">
            ×
          </button>
        </div>
      )}

      {publishOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl">
            <h3 className="text-base font-semibold">Publish Drafts to Live Portfolio</h3>
            <p className="mt-1 text-xs text-slate-400">
              This will create a new immutable revision snapshot and immediately revalidate the public site.
            </p>
            <input
              value={publishSummary}
              onChange={(e) => setPublishSummary(e.target.value)}
              placeholder="Revision summary note (optional, e.g. Updated experience bullets)"
              className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPublishOpen(false)}
                className="rounded-lg border border-slate-700 px-3.5 py-1.5 text-xs text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={publishing}
                onClick={async () => {
                  setPublishing(true);
                  handleSaveState('saving');
                  try {
                    await publishAction(publishSummary);
                    setPublishSummary('');
                    setPublishOpen(false);
                    await onRefresh();
                    handleSaveState('saved');
                  } catch (e) {
                    handleSaveState('error', e instanceof Error ? e.message : 'Publish failed');
                  } finally {
                    setPublishing(false);
                  }
                }}
                className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
              >
                {publishing ? 'Publishing...' : 'Publish Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={pickerState.open}
        mediaList={mediaList}
        aspectHint={pickerState.aspectHint}
        onClose={() => setPickerState((p) => ({ ...p, open: false }))}
        onSelect={pickerState.onSelect}
        onMediaMutated={async (next) => {
          setMediaOverride(next);
          await onRefresh();
          setMediaOverride(null);
        }}
      />
    </div>
  );
}
