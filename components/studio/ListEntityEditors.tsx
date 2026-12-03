'use client';

import React, { useState } from 'react';
import {
  addProjectScreenshotDraftAction,
  deleteCvAction,
  deleteDraftItemAction,
  exportBackupAction,
  importBackupAction,
  reorderDraftItemsAction,
  restoreRevisionAction,
  setActiveCvAction,
  toggleDraftVisibilityAction,
  updateSectionDraftAction,
  uploadCvAction,
  upsertDraftItemAction,
  upsertGalleryItemDraftAction,
} from '@/lib/actions/cms';
import type {
  ArtifactsContent,
  EducationContent,
  ExperienceRow,
  PortfolioSnapshot,
  ProjectRow,
  RunnerScenarioWithLines,
  TestRunnerContent,
  WorkContent,
} from '@/lib/db/types';
import type { CvFileRow, RawGalleryItemRow, RawProjectScreenshotRow, RevisionRow } from '@/lib/db/studio-loader';
import { SortableList } from './SortableList';
import {
  ConfirmDeleteButton,
  FieldInput,
  FieldTextarea,
  FieldToggle,
  IconKeySelect,
  PanelCard,
} from './StudioControls';
import { getSectionRow, SectionHeaderEditor, type EditorSharedProps } from './SectionEditors';

function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function StlcEditor({ draft, onRefresh, onSaveState }: EditorSharedProps) {
  const section = getSectionRow(draft, 'process');
  const [form, setForm] = useState({
    id: '',
    step_number: '01',
    title: '',
    summary: '',
    detail_text: '',
    artifacts_text: '',
  });

  async function saveHeader(meta: { eyebrow: string; title_html: string; subtitle: string; is_visible: boolean }) {
    onSaveState('saving');
    await updateSectionDraftAction({ section_key: 'process', ...meta, content_json: section.content_json });
    await onRefresh();
    onSaveState('saved');
  }

  return (
    <div className="space-y-6">
      <PanelCard title="STLC & Methodology">
        <SectionHeaderEditor sectionKey="process" draft={draft} onSave={saveHeader} />
        <SortableList
          items={draft.stlcSteps}
          onReorder={async (ids) => {
            await reorderDraftItemsAction('stlc_steps', ids);
            await onRefresh();
          }}
          renderItem={(step) => (
            <div className="flex flex-wrap items-start justify-between gap-2 text-xs">
              <div>
                <p className="font-semibold text-slate-100">
                  {step.step_number} — {step.title}
                </p>
                <p className="text-slate-400">{step.summary}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      id: step.id,
                      step_number: step.step_number,
                      title: step.title,
                      summary: step.summary,
                      detail_text: step.detail_text,
                      artifacts_text: step.artifacts_json.join('\n'),
                    })
                  }
                  className="rounded border border-slate-700 px-2.5 py-1 text-slate-200 hover:bg-slate-800"
                >
                  Edit
                </button>
                <ConfirmDeleteButton
                  onConfirm={async () => {
                    await deleteDraftItemAction('stlc_steps', step.id);
                    await onRefresh();
                  }}
                />
              </div>
            </div>
          )}
        />

        <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-950/60 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            {form.id ? 'Edit STLC Step' : 'Add STLC Step'}
          </h3>
          <div className="grid gap-3 md:grid-cols-3">
            <FieldInput label="Step Number" value={form.step_number} onChange={(v) => setForm({ ...form, step_number: v })} />
            <FieldInput label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
            <FieldInput label="Summary" value={form.summary} onChange={(v) => setForm({ ...form, summary: v })} />
          </div>
          <FieldTextarea label="Detail Expansion Copy" value={form.detail_text} onChange={(v) => setForm({ ...form, detail_text: v })} rows={2} />
          <FieldTextarea label="Artifacts (one tag per line)" value={form.artifacts_text} onChange={(v) => setForm({ ...form, artifacts_text: v })} rows={2} />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={async () => {
                if (!form.title.trim() || !form.summary.trim()) return;
                onSaveState('saving');
                await upsertDraftItemAction('stlc_steps', {
                  ...(form.id ? { id: form.id } : {}),
                  step_number: form.step_number,
                  title: form.title,
                  summary: form.summary,
                  detail_text: form.detail_text,
                  artifacts_json: linesToArray(form.artifacts_text),
                  position: draft.stlcSteps.length,
                  is_visible: true,
                });
                setForm({ id: '', step_number: '01', title: '', summary: '', detail_text: '', artifacts_text: '' });
                await onRefresh();
                onSaveState('saved');
              }}
              className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white"
            >
              {form.id ? 'Update Step' : '+ Add Step'}
            </button>
            {form.id && (
              <button
                type="button"
                onClick={() => setForm({ id: '', step_number: '01', title: '', summary: '', detail_text: '', artifacts_text: '' })}
                className="rounded border border-slate-700 px-3 py-1.5 text-xs text-slate-300"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </div>
      </PanelCard>
    </div>
  );
}

export function SkillsEditor({ draft, onRefresh, onSaveState }: EditorSharedProps) {
  const section = getSectionRow(draft, 'skills');
  const [newGroup, setNewGroup] = useState({ slug: '', title: '', icon_key: 'shield' });
  const [chipInputs, setChipInputs] = useState<Record<string, string>>({});

  async function saveHeader(meta: { eyebrow: string; title_html: string; subtitle: string; is_visible: boolean }) {
    onSaveState('saving');
    await updateSectionDraftAction({ section_key: 'skills', ...meta, content_json: section.content_json });
    await onRefresh();
    onSaveState('saved');
  }

  return (
    <div className="space-y-6">
      <PanelCard title="Skills & QA Competency Matrix">
        <SectionHeaderEditor sectionKey="skills" draft={draft} onSave={saveHeader} />
        <SortableList
          items={draft.skillGroups}
          onReorder={async (ids) => {
            await reorderDraftItemsAction('skill_groups', ids);
            await onRefresh();
          }}
          renderItem={(group) => (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-semibold text-slate-100">
                  {group.title} <span className="text-xs font-normal text-slate-500">({group.items.length} skills)</span>
                </div>
                <ConfirmDeleteButton
                  onConfirm={async () => {
                    await deleteDraftItemAction('skill_groups', group.id);
                    await onRefresh();
                  }}
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {group.items.map((chip) => (
                  <span key={chip.id} className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200">
                    {chip.name}
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteDraftItemAction('skills', chip.id);
                        await onRefresh();
                      }}
                      className="text-slate-400 hover:text-red-400"
                      aria-label={`Remove ${chip.name}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  value={chipInputs[group.id] ?? ''}
                  onChange={(e) => setChipInputs({ ...chipInputs, [group.id]: e.target.value })}
                  placeholder="Add skill chip..."
                  className="flex-1 rounded border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-100"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const name = (chipInputs[group.id] ?? '').trim();
                    if (!name) return;
                    await upsertDraftItemAction('skills', {
                      group_id: group.id,
                      name,
                      position: group.items.length,
                      is_visible: true,
                    });
                    setChipInputs({ ...chipInputs, [group.id]: '' });
                    await onRefresh();
                  }}
                  className="rounded bg-emerald-600 px-3 py-1 text-xs font-medium text-white"
                >
                  + Add Skill
                </button>
              </div>
            </div>
          )}
        />

        <div className="grid items-end gap-2 rounded-lg border border-dashed border-slate-700 p-3 md:grid-cols-4">
          <FieldInput label="Group Slug" value={newGroup.slug} onChange={(v) => setNewGroup({ ...newGroup, slug: v })} placeholder="automation" />
          <FieldInput label="Group Title" value={newGroup.title} onChange={(v) => setNewGroup({ ...newGroup, title: v })} placeholder="Test Automation" />
          <IconKeySelect value={newGroup.icon_key} onChange={(v) => setNewGroup({ ...newGroup, icon_key: v })} />
          <button
            type="button"
            onClick={async () => {
              if (!newGroup.slug.trim() || !newGroup.title.trim()) return;
              await upsertDraftItemAction('skill_groups', {
                ...newGroup,
                position: draft.skillGroups.length,
                is_visible: true,
              });
              setNewGroup({ slug: '', title: '', icon_key: 'shield' });
              await onRefresh();
            }}
            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white"
          >
            + Add Category
          </button>
        </div>
      </PanelCard>
    </div>
  );
}

export function ExperienceEditor({ draft, onRefresh, onSaveState, onUndoRegister }: EditorSharedProps) {
  const section = getSectionRow(draft, 'experience');
  const emptyForm = {
    id: '',
    role_title: '',
    company: '',
    company_note: '',
    location: 'Dhaka, Bangladesh',
    start_date: '',
    end_date: 'Present',
    is_current: false,
    bullets_text: '',
  };
  const [form, setForm] = useState(emptyForm);

  async function saveHeader(meta: { eyebrow: string; title_html: string; subtitle: string; is_visible: boolean }) {
    onSaveState('saving');
    await updateSectionDraftAction({ section_key: 'experience', ...meta, content_json: section.content_json });
    await onRefresh();
    onSaveState('saved');
  }

  function loadForEdit(exp: ExperienceRow) {
    setForm({
      id: exp.id,
      role_title: exp.role_title,
      company: exp.company,
      company_note: exp.company_note,
      location: exp.location,
      start_date: exp.start_date,
      end_date: exp.end_date,
      is_current: exp.is_current,
      bullets_text: exp.bullets_json.join('\n'),
    });
  }

  return (
    <PanelCard title="Work Experience Timeline">
      <SectionHeaderEditor sectionKey="experience" draft={draft} onSave={saveHeader} />
      <SortableList
        items={draft.experiences}
        onReorder={async (ids) => {
          await reorderDraftItemsAction('experiences', ids);
          await onRefresh();
        }}
        renderItem={(exp) => (
          <div className="flex flex-wrap items-start justify-between gap-2 text-xs">
            <div>
              <p className="font-semibold text-slate-100">
                {exp.role_title} — <span className="text-emerald-400">{exp.company}</span>
              </p>
              <p className="text-slate-400">
                {exp.start_date} – {exp.end_date} · {exp.bullets_json.length} bullets
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => loadForEdit(exp)} className="rounded border border-slate-700 px-2.5 py-1 text-slate-200">
                Edit
              </button>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  const res = await deleteDraftItemAction('experiences', exp.id);
                  if (res.deletedItem) {
                    const snap = res.deletedItem as Record<string, unknown>;
                    onUndoRegister(`Deleted experience "${exp.role_title}"`, async () => {
                      await upsertDraftItemAction('experiences', { ...snap, id: undefined });
                      await onRefresh();
                    });
                  }
                  await onRefresh();
                }}
              />
            </div>
          </div>
        )}
      />

      <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-950/60 p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
          {form.id ? 'Edit Role' : 'Add Role'}
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          <FieldInput label="Role Title" value={form.role_title} onChange={(v) => setForm({ ...form, role_title: v })} />
          <FieldInput label="Company" value={form.company} onChange={(v) => setForm({ ...form, company: v })} />
          <FieldInput label="Company Note" value={form.company_note} onChange={(v) => setForm({ ...form, company_note: v })} />
          <FieldInput label="Location" value={form.location} onChange={(v) => setForm({ ...form, location: v })} />
          <FieldInput label="Start Date" value={form.start_date} onChange={(v) => setForm({ ...form, start_date: v })} placeholder="Jan 2024" />
          <FieldInput label="End Date" value={form.end_date} onChange={(v) => setForm({ ...form, end_date: v })} placeholder="Present" />
        </div>
        <FieldToggle label="Current Role" checked={form.is_current} onChange={(v) => setForm({ ...form, is_current: v })} />
        <FieldTextarea label="Bullet Points (one bullet per line)" value={form.bullets_text} onChange={(v) => setForm({ ...form, bullets_text: v })} rows={4} />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={async () => {
              if (!form.role_title.trim() || !form.company.trim() || !form.start_date.trim()) return;
              onSaveState('saving');
              await upsertDraftItemAction('experiences', {
                ...(form.id ? { id: form.id } : {}),
                role_title: form.role_title,
                company: form.company,
                company_note: form.company_note,
                location: form.location,
                start_date: form.start_date,
                end_date: form.end_date,
                is_current: form.is_current,
                bullets_json: linesToArray(form.bullets_text),
                position: draft.experiences.length,
                is_visible: true,
              });
              setForm(emptyForm);
              await onRefresh();
              onSaveState('saved');
            }}
            className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white"
          >
            {form.id ? 'Save Role' : '+ Add Role'}
          </button>
          {form.id && (
            <button type="button" onClick={() => setForm(emptyForm)} className="rounded border border-slate-700 px-3 py-1.5 text-xs text-slate-300">
              Cancel
            </button>
          )}
        </div>
      </div>
    </PanelCard>
  );
}

export function ProjectsEditor({
  draft,
  rawScreenshots,
  onRefresh,
  onSaveState,
  onUndoRegister,
  onOpenMediaPicker,
}: EditorSharedProps & { rawScreenshots: RawProjectScreenshotRow[] }) {
  const section = getSectionRow(draft, 'work');
  const [workForm, setWorkForm] = useState<WorkContent>(draft.work);
  const [filterCat, setFilterCat] = useState('all');
  const [editing, setEditing] = useState<ProjectRow | null>(null);
  const [newCat, setNewCat] = useState({ key: '', label: '', summary_label: '' });
  const [screenCaption, setScreenCaption] = useState('');

  const filteredProjects = filterCat === 'all' ? draft.projects : draft.projects.filter((p) => p.category_key === filterCat);

  function startNewProject() {
    setEditing({
      id: '',
      slug: `project-${Date.now()}`,
      code: `PRJ-${String(draft.projects.length + 1).padStart(2, '0')}`,
      category_key: draft.projectCategories[0]?.key ?? 'gov',
      title: '',
      subtitle: '',
      organization: '',
      badge_text: 'QA Verified',
      badge_variant: 'pass',
      secondary_badge_text: null,
      secondary_badge_variant: null,
      is_featured: false,
      bullets_json: ['End-to-end functional and regression verification'],
      cta_label: 'Inspect QA Scope',
      external_url: null,
      external_label: null,
      terminal_title: null,
      terminal_badge: null,
      terminal_command: null,
      terminal_rows_json: [],
      modal_overview: '',
      modal_testing_json: [],
      modal_tools_json: [],
      modal_points_json: [],
      screenshots: [],
      position: draft.projects.length,
      is_visible: true,
    });
  }

  return (
    <div className="space-y-6">
      <PanelCard
        title="Projects & Case Studies Settings"
        actions={
          <button
            type="button"
            onClick={async () => {
              onSaveState('saving');
              await updateSectionDraftAction({
                section_key: 'work',
                eyebrow: section.eyebrow,
                title_html: section.title_html,
                subtitle: section.subtitle,
                is_visible: section.is_visible,
                content_json: { ...workForm },
              });
              await onRefresh();
              onSaveState('saved');
            }}
            className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white"
          >
            Save Work Settings
          </button>
        }
      >
        <SectionHeaderEditor
          sectionKey="work"
          draft={draft}
          onSave={async (meta) => {
            onSaveState('saving');
            await updateSectionDraftAction({ section_key: 'work', ...meta, content_json: { ...workForm } });
            await onRefresh();
            onSaveState('saved');
          }}
        />
        <div className="grid gap-3 md:grid-cols-2">
          <FieldInput label="All Filter Label" value={workForm.all_filter_label} onChange={(v) => setWorkForm({ ...workForm, all_filter_label: v })} />
          <FieldInput label="Portfolio Footnote HTML" value={workForm.footnote_html} onChange={(v) => setWorkForm({ ...workForm, footnote_html: v })} />
        </div>
      </PanelCard>

      <PanelCard title="Project Filter Categories">
        <div className="flex flex-wrap gap-2">
          {draft.projectCategories.map((c) => (
            <div key={c.id} className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs">
              <span className="font-semibold text-emerald-400">{c.key}</span>
              <span className="text-slate-200">{c.label}</span>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  await deleteDraftItemAction('project_categories', c.id);
                  await onRefresh();
                }}
              />
            </div>
          ))}
        </div>
        <div className="grid items-end gap-2 md:grid-cols-4">
          <FieldInput label="Category Key" value={newCat.key} onChange={(v) => setNewCat({ ...newCat, key: v })} placeholder="fintech" />
          <FieldInput label="Tab Label" value={newCat.label} onChange={(v) => setNewCat({ ...newCat, label: v })} placeholder="Banking & Fintech" />
          <FieldInput label="Summary Label" value={newCat.summary_label} onChange={(v) => setNewCat({ ...newCat, summary_label: v })} />
          <button
            type="button"
            onClick={async () => {
              if (!newCat.key.trim() || !newCat.label.trim()) return;
              await upsertDraftItemAction('project_categories', {
                ...newCat,
                position: draft.projectCategories.length,
                is_visible: true,
              });
              setNewCat({ key: '', label: '', summary_label: '' });
              await onRefresh();
            }}
            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white"
          >
            + Add Category
          </button>
        </div>
      </PanelCard>

      <PanelCard
        title={`Projects (${filteredProjects.length})`}
        actions={
          <button type="button" onClick={startNewProject} className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white">
            + New Project
          </button>
        }
      >
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilterCat('all')}
            className={`rounded-full px-3 py-1 text-xs ${filterCat === 'all' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}`}
          >
            All ({draft.projects.length})
          </button>
          {draft.projectCategories.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setFilterCat(c.key)}
              className={`rounded-full px-3 py-1 text-xs ${filterCat === c.key ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <SortableList
          items={filteredProjects}
          onReorder={async (ids) => {
            if (filterCat !== 'all') return;
            await reorderDraftItemsAction('projects', ids);
            await onRefresh();
          }}
          renderItem={(proj) => (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-semibold text-slate-100">
                  [{proj.code}] {proj.title}{' '}
                  {proj.is_featured && <span className="ml-1 rounded bg-emerald-950 px-1.5 py-0.5 text-emerald-300">Featured</span>}
                  {!proj.is_visible && <span className="ml-1 rounded bg-amber-950 px-1.5 py-0.5 text-amber-300">Hidden</span>}
                </p>
                <p className="text-slate-400">
                  {proj.category_key} · {proj.organization}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button type="button" onClick={() => setEditing(proj)} className="rounded border border-slate-700 px-2.5 py-1 text-slate-200 hover:bg-slate-800">
                  Edit / Screenshots
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await toggleDraftVisibilityAction('projects', proj.id, !proj.is_visible);
                    await onRefresh();
                  }}
                  className="rounded border border-slate-700 px-2.5 py-1 text-slate-300"
                >
                  {proj.is_visible ? 'Hide' : 'Show'}
                </button>
                <ConfirmDeleteButton
                  onConfirm={async () => {
                    const res = await deleteDraftItemAction('projects', proj.id);
                    if (res.deletedItem) {
                      const snap = res.deletedItem as Record<string, unknown>;
                      onUndoRegister(`Deleted project "${proj.title}"`, async () => {
                        await upsertDraftItemAction('projects', { ...snap, id: undefined });
                        await onRefresh();
                      });
                    }
                    await onRefresh();
                  }}
                />
              </div>
            </div>
          )}
        />
      </PanelCard>

      {editing && (
        <ProjectEditorModal
          project={editing}
          categories={draft.projectCategories}
          rawScreenshots={rawScreenshots.filter((s) => s.project_id === editing.id)}
          screenCaption={screenCaption}
          setScreenCaption={setScreenCaption}
          onClose={() => setEditing(null)}
          onOpenMediaPicker={onOpenMediaPicker}
          onSave={async (payload) => {
            onSaveState('saving');
            try {
              await upsertDraftItemAction('projects', payload);
              setEditing(null);
              await onRefresh();
              onSaveState('saved');
            } catch (e) {
              onSaveState('error', e instanceof Error ? e.message : 'Project save failed');
            }
          }}
          onAddScreenshot={async (projectId, mediaId, caption, pos) => {
            await addProjectScreenshotDraftAction({ project_id: projectId, media_id: mediaId, caption, position: pos });
            await onRefresh();
          }}
          onDeleteScreenshot={async (screenshotId) => {
            await deleteDraftItemAction('project_screenshots', screenshotId);
            await onRefresh();
          }}
        />
      )}
    </div>
  );
}

function ProjectEditorModal({
  project,
  categories,
  rawScreenshots,
  screenCaption,
  setScreenCaption,
  onClose,
  onOpenMediaPicker,
  onSave,
  onAddScreenshot,
  onDeleteScreenshot,
}: {
  project: ProjectRow;
  categories: PortfolioSnapshot['projectCategories'];
  rawScreenshots: RawProjectScreenshotRow[];
  screenCaption: string;
  setScreenCaption: (v: string) => void;
  onClose: () => void;
  onOpenMediaPicker: EditorSharedProps['onOpenMediaPicker'];
  onSave: (payload: Record<string, unknown>) => Promise<void>;
  onAddScreenshot: (projectId: string, mediaId: string, caption: string, pos: number) => Promise<void>;
  onDeleteScreenshot: (screenshotId: string) => Promise<void>;
}) {
  const [form, setForm] = useState({ ...project });
  const [bulletsText, setBulletsText] = useState(project.bullets_json.join('\n'));
  const [testingText, setTestingText] = useState(project.modal_testing_json.join(', '));
  const [toolsText, setToolsText] = useState(project.modal_tools_json.join(', '));
  const [pointsText, setPointsText] = useState(project.modal_points_json.join('\n'));
  const [termRowsText, setTermRowsText] = useState(project.terminal_rows_json.map((r) => `${r.key}|${r.value}`).join('\n'));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-semibold text-slate-100">{form.id ? `Edit ${form.code}: ${form.title}` : 'Create New Project'}</h3>
          <button type="button" onClick={onClose} className="rounded border border-slate-700 px-3 py-1 text-xs text-slate-300">
            Close
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid gap-3 md:grid-cols-3">
            <FieldInput label="Slug (unique)" value={form.slug} onChange={(v) => setForm({ ...form, slug: v })} />
            <FieldInput label="Code" value={form.code} onChange={(v) => setForm({ ...form, code: v })} />
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Category</label>
              <select
                value={form.category_key}
                onChange={(e) => setForm({ ...form, category_key: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
              >
                {categories.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <FieldInput label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
            <FieldInput label="Subtitle" value={form.subtitle} onChange={(v) => setForm({ ...form, subtitle: v })} />
            <FieldInput label="Organization" value={form.organization} onChange={(v) => setForm({ ...form, organization: v })} />
          </div>

          <div className="grid gap-3 md:grid-cols-4">
            <FieldInput label="Badge Text" value={form.badge_text} onChange={(v) => setForm({ ...form, badge_text: v })} />
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Badge Variant</label>
              <select
                value={form.badge_variant}
                onChange={(e) => setForm({ ...form, badge_variant: e.target.value as 'pass' | 'cyan' })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
              >
                <option value="pass">pass (Green)</option>
                <option value="cyan">cyan</option>
              </select>
            </div>
            <FieldInput label="CTA Label" value={form.cta_label} onChange={(v) => setForm({ ...form, cta_label: v })} />
            <FieldToggle label="Featured Card (terminal layout)" checked={form.is_featured} onChange={(v) => setForm({ ...form, is_featured: v })} />
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <FieldInput label="External URL (optional)" value={form.external_url ?? ''} onChange={(v) => setForm({ ...form, external_url: v || null })} />
            <FieldInput label="External Label (optional)" value={form.external_label ?? ''} onChange={(v) => setForm({ ...form, external_label: v || null })} />
          </div>

          <FieldTextarea label="Card Bullets (one per line)" value={bulletsText} onChange={setBulletsText} rows={3} />

          {form.is_featured && (
            <div className="space-y-3 rounded-lg border border-emerald-900/60 bg-slate-950/60 p-3">
              <div className="grid gap-3 md:grid-cols-3">
                <FieldInput label="Terminal Title" value={form.terminal_title ?? ''} onChange={(v) => setForm({ ...form, terminal_title: v || null })} />
                <FieldInput label="Terminal Badge" value={form.terminal_badge ?? ''} onChange={(v) => setForm({ ...form, terminal_badge: v || null })} />
                <FieldInput label="Terminal Command" value={form.terminal_command ?? ''} onChange={(v) => setForm({ ...form, terminal_command: v || null })} />
              </div>
              <FieldTextarea label="Terminal KV Rows (KEY|Value per line)" value={termRowsText} onChange={setTermRowsText} rows={4} />
            </div>
          )}

          <FieldTextarea label="Modal Overview" value={form.modal_overview} onChange={(v) => setForm({ ...form, modal_overview: v })} rows={3} />
          <div className="grid gap-3 md:grid-cols-2">
            <FieldInput label="Testing Focus Chips (comma separated)" value={testingText} onChange={setTestingText} />
            <FieldInput label="Tools Used Chips (comma separated)" value={toolsText} onChange={setToolsText} />
          </div>
          <FieldTextarea label="Modal Key Findings (one per line)" value={pointsText} onChange={setPointsText} rows={3} />

          {form.id && (
            <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-200">Modal Screenshots ({rawScreenshots.length})</span>
                <div className="flex items-center gap-2">
                  <input
                    value={screenCaption}
                    onChange={(e) => setScreenCaption(e.target.value)}
                    placeholder="Caption for next screenshot..."
                    className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onOpenMediaPicker({
                        aspectHint: '16:10',
                        onSelect: (media) => {
                          void onAddScreenshot(form.id, media.id, screenCaption || media.alt_text, rawScreenshots.length);
                          setScreenCaption('');
                        },
                      })
                    }
                    className="rounded bg-sky-600 px-3 py-1 text-xs font-medium text-white"
                  >
                    + Attach Screenshot
                  </button>
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {project.screenshots.map((sc) => (
                  <div key={sc.id} className="flex items-center justify-between gap-2 rounded border border-slate-800 bg-slate-900 p-2 text-xs">
                    <span className="truncate text-slate-300">{sc.caption || sc.alt}</span>
                    <button type="button" onClick={() => onDeleteScreenshot(sc.id)} className="text-red-400 hover:underline">
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-300">
              Cancel
            </button>
            <button
              type="button"
              onClick={() =>
                onSave({
                  ...(form.id ? { id: form.id } : {}),
                  slug: form.slug,
                  code: form.code,
                  category_key: form.category_key,
                  title: form.title,
                  subtitle: form.subtitle,
                  organization: form.organization,
                  badge_text: form.badge_text,
                  badge_variant: form.badge_variant,
                  secondary_badge_text: form.secondary_badge_text,
                  secondary_badge_variant: form.secondary_badge_variant,
                  is_featured: form.is_featured,
                  bullets_json: linesToArray(bulletsText),
                  cta_label: form.cta_label,
                  external_url: form.external_url,
                  external_label: form.external_label,
                  terminal_title: form.terminal_title,
                  terminal_badge: form.terminal_badge,
                  terminal_command: form.terminal_command,
                  terminal_rows_json: termRowsText
                    .split('\n')
                    .map((l) => l.trim())
                    .filter(Boolean)
                    .map((l) => {
                      const [key, ...rest] = l.split('|');
                      return { key: (key ?? '').trim(), value: rest.join('|').trim() };
                    })
                    .filter((r) => r.key && r.value),
                  modal_overview: form.modal_overview,
                  modal_testing_json: testingText.split(',').map((s) => s.trim()).filter(Boolean),
                  modal_tools_json: toolsText.split(',').map((s) => s.trim()).filter(Boolean),
                  modal_points_json: linesToArray(pointsText),
                  position: form.position,
                  is_visible: form.is_visible,
                })
              }
              className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-medium text-white hover:bg-emerald-500"
            >
              Save Project Draft
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TestRunnerEditor({ draft, onRefresh, onSaveState }: EditorSharedProps) {
  const section = getSectionRow(draft, 'test_runner');
  const [runnerForm, setRunnerForm] = useState<TestRunnerContent>(draft.testRunner);
  const [selected, setSelected] = useState<RunnerScenarioWithLines | null>(draft.runnerScenarios[0] ?? null);
  const [newTab, setNewTab] = useState({ suite_key: '', tab_label: '', command: '' });
  const [newLine, setNewLine] = useState({ line_type: 'pass' as 'info' | 'pass' | 'fail' | 'warn' | 'highlight', text: '' });

  const activeScenario = draft.runnerScenarios.find((s) => s.id === selected?.id) ?? draft.runnerScenarios[0] ?? null;

  return (
    <div className="space-y-6">
      <PanelCard
        title="Interactive QA Test Runner"
        actions={
          <button
            type="button"
            onClick={async () => {
              onSaveState('saving');
              await updateSectionDraftAction({
                section_key: 'test_runner',
                eyebrow: section.eyebrow,
                title_html: section.title_html,
                subtitle: section.subtitle,
                is_visible: section.is_visible,
                content_json: { ...runnerForm },
              });
              await onRefresh();
              onSaveState('saved');
            }}
            className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white"
          >
            Save Runner Labels
          </button>
        }
      >
        <SectionHeaderEditor
          sectionKey="test_runner"
          draft={draft}
          onSave={async (meta) => {
            await updateSectionDraftAction({ section_key: 'test_runner', ...meta, content_json: { ...runnerForm } });
            await onRefresh();
          }}
        />
        <div className="grid gap-3 md:grid-cols-3">
          <FieldInput label="Prompt Label" value={runnerForm.prompt_label} onChange={(v) => setRunnerForm({ ...runnerForm, prompt_label: v })} />
          <FieldInput label="Status Badge" value={runnerForm.status_badge} onChange={(v) => setRunnerForm({ ...runnerForm, status_badge: v })} />
          <FieldInput label="Run Button Label" value={runnerForm.run_button_label} onChange={(v) => setRunnerForm({ ...runnerForm, run_button_label: v })} />
          <FieldInput label="Clear Button Label" value={runnerForm.clear_button_label} onChange={(v) => setRunnerForm({ ...runnerForm, clear_button_label: v })} />
          <FieldInput label="Idle Hint Text" value={runnerForm.hint_text} onChange={(v) => setRunnerForm({ ...runnerForm, hint_text: v })} />
        </div>
      </PanelCard>

      <PanelCard title="Suite Tabs & Console Lines">
        <div className="flex flex-wrap gap-2">
          {draft.runnerScenarios.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => setSelected(sc)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                activeScenario?.id === sc.id ? 'bg-emerald-600 text-white' : 'border border-slate-700 text-slate-300'
              }`}
            >
              {sc.tab_label} ({sc.lines.length})
            </button>
          ))}
        </div>

        {activeScenario && (
          <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-emerald-400">{activeScenario.command}</span>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  await deleteDraftItemAction('runner_scenarios', activeScenario.id);
                  setSelected(null);
                  await onRefresh();
                }}
              />
            </div>

            <div className="space-y-1.5">
              {activeScenario.lines.map((line) => (
                <div key={line.id} className="flex items-center justify-between gap-2 rounded bg-slate-900 px-2.5 py-1.5 font-mono text-xs">
                  <span className="truncate text-slate-200">
                    [{line.line_type}] {line.text}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteDraftItemAction('runner_log_lines', line.id);
                      await onRefresh();
                    }}
                    className="text-red-400 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={newLine.line_type}
                onChange={(e) => setNewLine({ ...newLine, line_type: e.target.value as typeof newLine.line_type })}
                className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-100"
              >
                <option value="info">info</option>
                <option value="pass">pass</option>
                <option value="fail">fail</option>
                <option value="warn">warn</option>
                <option value="highlight">highlight</option>
              </select>
              <input
                value={newLine.text}
                onChange={(e) => setNewLine({ ...newLine, text: e.target.value })}
                placeholder="Terminal output line..."
                className="min-w-[200px] flex-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-100"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!newLine.text.trim()) return;
                  await upsertDraftItemAction('runner_log_lines', {
                    scenario_id: activeScenario.id,
                    line_type: newLine.line_type,
                    text: newLine.text,
                    position: activeScenario.lines.length,
                    is_visible: true,
                  });
                  setNewLine({ ...newLine, text: '' });
                  await onRefresh();
                }}
                className="rounded bg-emerald-600 px-3 py-1 text-xs font-medium text-white"
              >
                + Add Log Line
              </button>
            </div>
          </div>
        )}

        <div className="grid items-end gap-2 rounded-lg border border-dashed border-slate-700 p-3 md:grid-cols-4">
          <FieldInput label="Suite Key" value={newTab.suite_key} onChange={(v) => setNewTab({ ...newTab, suite_key: v })} />
          <FieldInput label="Tab Label" value={newTab.tab_label} onChange={(v) => setNewTab({ ...newTab, tab_label: v })} />
          <FieldInput label="Terminal Command" value={newTab.command} onChange={(v) => setNewTab({ ...newTab, command: v })} />
          <button
            type="button"
            onClick={async () => {
              if (!newTab.suite_key.trim() || !newTab.tab_label.trim()) return;
              await upsertDraftItemAction('runner_scenarios', {
                ...newTab,
                typing_speed_ms: 220,
                position: draft.runnerScenarios.length,
                is_visible: true,
              });
              setNewTab({ suite_key: '', tab_label: '', command: '' });
              await onRefresh();
            }}
            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white"
          >
            + Add Suite Tab
          </button>
        </div>
      </PanelCard>
    </div>
  );
}

export function GalleryEditor({
  draft,
  rawGalleryItems,
  onRefresh,
  onSaveState,
  onOpenMediaPicker,
}: EditorSharedProps & { rawGalleryItems: RawGalleryItemRow[] }) {
  const section = getSectionRow(draft, 'artifacts');
  const [artForm, setArtForm] = useState<ArtifactsContent>(draft.artifacts);
  const [newTitle, setNewTitle] = useState('');
  const [darkMediaId, setDarkMediaId] = useState('');
  const [lightMediaId, setLightMediaId] = useState('');

  return (
    <PanelCard
      title="QA Proof Gallery (Dark / Light Assets)"
      actions={
        <button
          type="button"
          onClick={async () => {
            onSaveState('saving');
            await updateSectionDraftAction({
              section_key: 'artifacts',
              eyebrow: section.eyebrow,
              title_html: section.title_html,
              subtitle: section.subtitle,
              is_visible: section.is_visible,
              content_json: { ...artForm },
            });
            await onRefresh();
            onSaveState('saved');
          }}
          className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white"
        >
          Save Autoplay Settings
        </button>
      }
    >
      <SectionHeaderEditor
        sectionKey="artifacts"
        draft={draft}
        onSave={async (meta) => {
          await updateSectionDraftAction({ section_key: 'artifacts', ...meta, content_json: { ...artForm } });
          await onRefresh();
        }}
      />
      <div className="grid gap-3 md:grid-cols-2">
        <FieldToggle label="Lightbox Autoplay" checked={artForm.autoplay_enabled} onChange={(v) => setArtForm({ ...artForm, autoplay_enabled: v })} />
        <FieldInput
          label="Autoplay Interval (ms)"
          type="number"
          value={String(artForm.autoplay_interval_ms)}
          onChange={(v) => setArtForm({ ...artForm, autoplay_interval_ms: Number(v) || 6000 })}
        />
      </div>

      <SortableList
        items={draft.galleryItems}
        onReorder={async (ids) => {
          await reorderDraftItemsAction('gallery_items', ids);
          await onRefresh();
        }}
        renderItem={(g) => (
          <div className="flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.dark_url} alt={g.title_alt} className="h-10 w-16 rounded border border-slate-700 object-cover" />
              <span className="font-medium text-slate-200">{g.title_alt}</span>
            </div>
            <ConfirmDeleteButton
              onConfirm={async () => {
                await deleteDraftItemAction('gallery_items', g.id);
                await onRefresh();
              }}
            />
          </div>
        )}
      />

      <div className="space-y-3 rounded-lg border border-dashed border-slate-700 p-3">
        <FieldInput label="Artifact Title / Alt Text" value={newTitle} onChange={setNewTitle} />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onOpenMediaPicker({ aspectHint: '16:10', onSelect: (m) => setDarkMediaId(m.id) })}
            className="rounded border border-slate-700 px-3 py-1.5 text-xs text-slate-200"
          >
            {darkMediaId ? 'Dark Asset Selected ✓' : 'Pick Dark Image / SVG'}
          </button>
          <button
            type="button"
            onClick={() => onOpenMediaPicker({ aspectHint: '16:10', onSelect: (m) => setLightMediaId(m.id) })}
            className="rounded border border-slate-700 px-3 py-1.5 text-xs text-slate-200"
          >
            {lightMediaId ? 'Light Asset Selected ✓' : 'Pick Light Variant (optional)'}
          </button>
          <button
            type="button"
            onClick={async () => {
              if (!newTitle.trim() || !darkMediaId) return;
              await upsertGalleryItemDraftAction({
                title_alt: newTitle,
                dark_media_id: darkMediaId,
                light_media_id: lightMediaId || null,
                position: rawGalleryItems.length,
                is_visible: true,
              });
              setNewTitle('');
              setDarkMediaId('');
              setLightMediaId('');
              await onRefresh();
            }}
            className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white"
          >
            + Add Gallery Item
          </button>
        </div>
      </div>
    </PanelCard>
  );
}

export function EducationCertsEditor({ draft, onRefresh, onSaveState }: EditorSharedProps) {
  const section = getSectionRow(draft, 'education');
  const [eduContent, setEduContent] = useState<EducationContent>(draft.educationContent);
  const [newEdu, setNewEdu] = useState({ degree: '', institution: '', result_badge: '', year_label: '' });
  const [newCert, setNewCert] = useState({ name: '', issuer: '', year_label: '', credential_url: '' });
  const [newLang, setNewLang] = useState({ name: '', proficiency: '', badge_variant: 'pass' as 'pass' | 'cyan' });

  return (
    <div className="space-y-6">
      <PanelCard
        title="Education, Certifications & Languages Copy"
        actions={
          <button
            type="button"
            onClick={async () => {
              onSaveState('saving');
              await updateSectionDraftAction({
                section_key: 'education',
                eyebrow: section.eyebrow,
                title_html: section.title_html,
                subtitle: section.subtitle,
                is_visible: section.is_visible,
                content_json: { ...eduContent },
              });
              await onRefresh();
              onSaveState('saved');
            }}
            className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white"
          >
            Save Section Copy
          </button>
        }
      >
        <div className="grid gap-3 md:grid-cols-2">
          <FieldInput label="Education Eyebrow" value={eduContent.edu_eyebrow} onChange={(v) => setEduContent({ ...eduContent, edu_eyebrow: v })} />
          <FieldInput label="Education Title HTML" value={eduContent.edu_title_html} onChange={(v) => setEduContent({ ...eduContent, edu_title_html: v })} />
          <FieldInput label="Certs Eyebrow" value={eduContent.cert_eyebrow} onChange={(v) => setEduContent({ ...eduContent, cert_eyebrow: v })} />
          <FieldInput label="Certs Title HTML" value={eduContent.cert_title_html} onChange={(v) => setEduContent({ ...eduContent, cert_title_html: v })} />
          <FieldInput label="Languages Label" value={eduContent.languages_label} onChange={(v) => setEduContent({ ...eduContent, languages_label: v })} />
        </div>
      </PanelCard>

      <PanelCard title="Academic Degrees">
        <SortableList
          items={draft.educationList}
          onReorder={async (ids) => {
            await reorderDraftItemsAction('education', ids);
            await onRefresh();
          }}
          renderItem={(ed) => (
            <div className="flex items-center justify-between gap-2 text-xs">
              <span>
                <strong>{ed.degree}</strong> — {ed.institution} ({ed.result_badge})
              </span>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  await deleteDraftItemAction('education', ed.id);
                  await onRefresh();
                }}
              />
            </div>
          )}
        />
        <div className="grid gap-2 md:grid-cols-5">
          <FieldInput label="Degree" value={newEdu.degree} onChange={(v) => setNewEdu({ ...newEdu, degree: v })} />
          <FieldInput label="Institution" value={newEdu.institution} onChange={(v) => setNewEdu({ ...newEdu, institution: v })} />
          <FieldInput label="Result Badge" value={newEdu.result_badge} onChange={(v) => setNewEdu({ ...newEdu, result_badge: v })} />
          <FieldInput label="Year" value={newEdu.year_label} onChange={(v) => setNewEdu({ ...newEdu, year_label: v })} />
          <button
            type="button"
            onClick={async () => {
              if (!newEdu.degree.trim() || !newEdu.institution.trim()) return;
              await upsertDraftItemAction('education', {
                ...newEdu,
                badge_variant: 'pass',
                position: draft.educationList.length,
                is_visible: true,
              });
              setNewEdu({ degree: '', institution: '', result_badge: '', year_label: '' });
              await onRefresh();
            }}
            className="self-end rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white"
          >
            + Add Degree
          </button>
        </div>
      </PanelCard>

      <PanelCard title="Certifications & Training">
        <SortableList
          items={draft.certifications}
          onReorder={async (ids) => {
            await reorderDraftItemsAction('certifications', ids);
            await onRefresh();
          }}
          renderItem={(cert) => (
            <div className="flex items-center justify-between gap-2 text-xs">
              <span>
                <strong>{cert.name}</strong> {cert.issuer ? `— ${cert.issuer}` : ''}
              </span>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  await deleteDraftItemAction('certifications', cert.id);
                  await onRefresh();
                }}
              />
            </div>
          )}
        />
        <div className="grid gap-2 md:grid-cols-4">
          <FieldInput label="Certification Name" value={newCert.name} onChange={(v) => setNewCert({ ...newCert, name: v })} />
          <FieldInput label="Issuer" value={newCert.issuer} onChange={(v) => setNewCert({ ...newCert, issuer: v })} />
          <FieldInput label="Credential URL (opt)" value={newCert.credential_url} onChange={(v) => setNewCert({ ...newCert, credential_url: v })} />
          <button
            type="button"
            onClick={async () => {
              if (!newCert.name.trim()) return;
              await upsertDraftItemAction('certifications', {
                name: newCert.name,
                issuer: newCert.issuer,
                year_label: newCert.year_label,
                credential_url: newCert.credential_url.trim() || null,
                position: draft.certifications.length,
                is_visible: true,
              });
              setNewCert({ name: '', issuer: '', year_label: '', credential_url: '' });
              await onRefresh();
            }}
            className="self-end rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white"
          >
            + Add Certification
          </button>
        </div>
      </PanelCard>

      <PanelCard title="Languages">
        <div className="flex flex-wrap gap-2">
          {draft.languages.map((lang) => (
            <div key={lang.id} className="flex items-center gap-2 rounded border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs">
              <span>
                <strong>{lang.name}</strong>: {lang.proficiency}
              </span>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  await deleteDraftItemAction('languages', lang.id);
                  await onRefresh();
                }}
              />
            </div>
          ))}
        </div>
        <div className="grid gap-2 md:grid-cols-3">
          <FieldInput label="Language" value={newLang.name} onChange={(v) => setNewLang({ ...newLang, name: v })} />
          <FieldInput label="Proficiency" value={newLang.proficiency} onChange={(v) => setNewLang({ ...newLang, proficiency: v })} />
          <button
            type="button"
            onClick={async () => {
              if (!newLang.name.trim() || !newLang.proficiency.trim()) return;
              await upsertDraftItemAction('languages', { ...newLang, position: draft.languages.length, is_visible: true });
              setNewLang({ name: '', proficiency: '', badge_variant: 'pass' });
              await onRefresh();
            }}
            className="self-end rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white"
          >
            + Add Language
          </button>
        </div>
      </PanelCard>
    </div>
  );
}

export function CvManagerPanel({
  cvFiles,
  onRefresh,
  onSaveState,
}: {
  cvFiles: CvFileRow[];
  onRefresh: () => Promise<void>;
  onSaveState: EditorSharedProps['onSaveState'];
}) {
  const [label, setLabel] = useState('');
  const [downloadFilename, setDownloadFilename] = useState('SQA_Engineer_Md_Jaker_Ullah_Chowdhury_Nahin.pdf');
  const [setActive, setSetActive] = useState(true);
  const [file, setFile] = useState<File | null>(null);

  return (
    <div className="space-y-6">
      <PanelCard title="Upload CV (PDF)">
        <div className="grid gap-3 md:grid-cols-2">
          <FieldInput label="Version Label" value={label} onChange={setLabel} placeholder="e.g. Updated Dec 2026 SQA CV" />
          <FieldInput label="Download Filename (.pdf)" value={downloadFilename} onChange={setDownloadFilename} />
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200"
          />
          <FieldToggle label="Set as Active Live CV immediately" checked={setActive} onChange={setSetActive} />
        </div>
        <button
          type="button"
          onClick={async () => {
            if (!file || !label.trim()) return;
            onSaveState('saving');
            try {
              const fd = new FormData();
              fd.set('file', file);
              fd.set('label', label);
              fd.set('download_filename', downloadFilename);
              fd.set('is_active', String(setActive));
              await uploadCvAction(fd);
              setLabel('');
              setFile(null);
              await onRefresh();
              onSaveState('saved');
            } catch (e) {
              onSaveState('error', e instanceof Error ? e.message : 'CV upload failed');
            }
          }}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-500"
        >
          Upload CV PDF
        </button>
      </PanelCard>

      <PanelCard title="Stored CV Versions">
        <div className="space-y-2">
          {cvFiles.map((cv) => (
            <div key={cv.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs">
              <div>
                <p className="font-semibold text-slate-100">
                  {cv.label}{' '}
                  {cv.is_active && <span className="ml-1 rounded bg-emerald-950 px-2 py-0.5 text-emerald-300">ACTIVE</span>}
                </p>
                <p className="text-slate-400">
                  {cv.download_filename} · {(cv.bytes / 1024).toFixed(1)} KB
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!cv.is_active && (
                  <button
                    type="button"
                    onClick={async () => {
                      await setActiveCvAction(cv.id);
                      await onRefresh();
                    }}
                    className="rounded border border-emerald-700 px-2.5 py-1 text-emerald-300"
                  >
                    Activate
                  </button>
                )}
                <a href="/cv" target="_blank" rel="noopener noreferrer" className="rounded border border-slate-700 px-2.5 py-1 text-slate-300">
                  Download / Test
                </a>
                {!cv.is_active && (
                  <ConfirmDeleteButton
                    onConfirm={async () => {
                      await deleteCvAction(cv.id);
                      await onRefresh();
                    }}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </PanelCard>
    </div>
  );
}

export function RevisionsPanel({
  revisions,
  onRefresh,
  onSaveState,
}: {
  revisions: RevisionRow[];
  onRefresh: () => Promise<void>;
  onSaveState: EditorSharedProps['onSaveState'];
}) {
  return (
    <PanelCard title="Revision History & Rollback" description="Every publish creates an immutable snapshot. Restoring places that snapshot into Draft so you can Preview before publishing.">
      <div className="space-y-2">
        {revisions.map((rev) => (
          <div key={rev.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs">
            <div>
              <p className="font-semibold text-slate-100">
                v{rev.version_number} — {rev.summary || 'Publish snapshot'}
              </p>
              <p className="text-slate-400">
                {new Date(rev.created_at).toLocaleString()} · {rev.published_by}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                onSaveState('saving');
                await restoreRevisionAction(rev.id);
                await onRefresh();
                onSaveState('saved');
              }}
              className="rounded border border-sky-700 px-3 py-1 text-sky-300 hover:bg-sky-950/60"
            >
              Restore to Draft
            </button>
          </div>
        ))}
      </div>
    </PanelCard>
  );
}

export function BackupPanel({ onRefresh, onSaveState }: { onRefresh: () => Promise<void>; onSaveState: EditorSharedProps['onSaveState'] }) {
  const [importJson, setImportJson] = useState('');
  const [dryRunReport, setDryRunReport] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PanelCard title="Export Full JSON Backup">
        <button
          type="button"
          onClick={async () => {
            const payload = await exportBackupAction();
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `nahin-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white"
        >
          Download Backup JSON
        </button>
      </PanelCard>

      <PanelCard title="Import JSON Backup (Dry-Run Validation Supported)">
        <FieldTextarea
          label="Paste Exported JSON Backup"
          value={importJson}
          onChange={setImportJson}
          rows={6}
          placeholder='{"schemaVersion":2,"draft":{...}}'
        />
        {dryRunReport && <p className="rounded border border-sky-800 bg-sky-950/40 p-2.5 font-mono text-xs text-sky-200">{dryRunReport}</p>}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={async () => {
              try {
                const res = await importBackupAction(importJson, true);
                setDryRunReport(`Dry-run valid: ${JSON.stringify(res.summary)}`);
              } catch (e) {
                setDryRunReport(`Validation error: ${e instanceof Error ? e.message : 'Invalid JSON'}`);
              }
            }}
            className="rounded border border-sky-700 px-3.5 py-1.5 text-xs text-sky-300"
          >
            Run Dry-Run Check
          </button>
          <button
            type="button"
            onClick={async () => {
              onSaveState('saving');
              try {
                const res = await importBackupAction(importJson, false);
                setDryRunReport(`Imported into Draft: ${JSON.stringify(res.summary)}`);
                await onRefresh();
                onSaveState('saved');
              } catch (e) {
                onSaveState('error', e instanceof Error ? e.message : 'Import failed');
              }
            }}
            className="rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-medium text-white"
          >
            Apply Backup to Draft
          </button>
        </div>
      </PanelCard>
    </div>
  );
}
