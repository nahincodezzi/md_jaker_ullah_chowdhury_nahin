'use client';

import React, { useState } from 'react';
import {
  deleteDraftItemAction,
  reorderDraftItemsAction,
  toggleDraftVisibilityAction,
  updateSectionDraftAction,
  upsertDraftItemAction,
} from '@/lib/actions/cms';
import type {
  AboutContent,
  ContactContent,
  FooterContent,
  HeaderContent,
  HeroContent,
  PortfolioSnapshot,
  SiteSectionRow,
  SiteSettingsContent,
} from '@/lib/db/types';
import type { MediaLibraryRow } from './MediaPickerModal';
import { RichTextEditor } from './RichTextEditor';
import { SortableList } from './SortableList';
import { ConfirmDeleteButton, FieldInput, FieldTextarea, FieldToggle, IconKeySelect, PanelCard } from './StudioControls';

export interface EditorSharedProps {
  draft: PortfolioSnapshot;
  mediaList: MediaLibraryRow[];
  onRefresh: () => Promise<void>;
  onSaveState: (state: 'saving' | 'saved' | 'error', msg?: string) => void;
  onUndoRegister: (label: string, undoFn: () => Promise<void>) => void;
  onOpenMediaPicker: (opts: { aspectHint: '4:5' | '16:10' | 'free'; onSelect: (media: MediaLibraryRow) => void }) => void;
}

export function getSectionRow(draft: PortfolioSnapshot, key: string): SiteSectionRow {
  return (
    draft.sections.find((s) => s.section_key === key) ?? {
      id: '',
      section_key: key,
      eyebrow: '',
      title_html: '',
      subtitle: '',
      section_order: 0,
      is_visible: true,
      content_json: {},
    }
  );
}

export function SectionHeaderEditor({
  sectionKey,
  draft,
  onSave,
  showSubtitle = true,
  allowHide = true,
}: {
  sectionKey: string;
  draft: PortfolioSnapshot;
  onSave: (patch: { eyebrow: string; title_html: string; subtitle: string; is_visible: boolean }) => Promise<void>;
  showSubtitle?: boolean;
  allowHide?: boolean;
}) {
  const row = getSectionRow(draft, sectionKey);
  const [eyebrow, setEyebrow] = useState(row.eyebrow);
  const [titleHtml, setTitleHtml] = useState(row.title_html);
  const [subtitle, setSubtitle] = useState(row.subtitle);
  const [isVisible, setIsVisible] = useState(row.is_visible);

  return (
    <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-950/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
          Section Header ({sectionKey})
        </span>
        {allowHide && (
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
            Visible on public site
          </label>
        )}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <FieldInput label="Eyebrow" value={eyebrow} onChange={setEyebrow} maxLength={60} />
        <FieldInput
          label="Heading (supports <span class=&quot;accent-text&quot;>)"
          value={titleHtml}
          onChange={setTitleHtml}
          maxLength={140}
        />
      </div>
      {showSubtitle && <FieldTextarea label="Subtitle" value={subtitle} onChange={setSubtitle} rows={2} />}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => onSave({ eyebrow, title_html: titleHtml, subtitle, is_visible: isVisible })}
          className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
        >
          Save Section Header
        </button>
      </div>
    </div>
  );
}

export function SiteSettingsEditor({ draft, onRefresh, onSaveState }: EditorSharedProps) {
  const section = getSectionRow(draft, 'site_settings');
  const [form, setForm] = useState<SiteSettingsContent>(draft.siteSettings);
  const [tokensText, setTokensText] = useState(
    draft.siteSettings.motion_bg_tokens.map((x) => `${x.t}|${x.k}`).join('\n')
  );

  async function saveSettings() {
    onSaveState('saving');
    try {
      const parsedTokens = tokensText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .map((line) => {
          const [t, kRaw] = line.split('|');
          const k = kRaw === 'pass' || kRaw === 'code' || kRaw === 'ink' ? kRaw : 'code';
          return { t: (t ?? '').trim(), k };
        })
        .filter((x) => x.t.length > 0);

      await updateSectionDraftAction({
        section_key: 'site_settings',
        eyebrow: section.eyebrow,
        title_html: section.title_html,
        subtitle: section.subtitle,
        is_visible: true,
        content_json: { ...form, motion_bg_tokens: parsedTokens },
      });
      await onRefresh();
      onSaveState('saved');
    } catch (e) {
      onSaveState('error', e instanceof Error ? e.message : 'Save failed');
    }
  }

  return (
    <PanelCard
      title="Site Settings, SEO & Theme"
      description="Global metadata, colors, default theme, and background motion configuration."
      actions={
        <button
          type="button"
          onClick={saveSettings}
          className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
        >
          Save Site Settings
        </button>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <FieldInput
          label="Page Title (<title>)"
          value={form.page_title}
          onChange={(v) => setForm({ ...form, page_title: v })}
          maxLength={80}
        />
        <FieldInput
          label="Manifest / Site Name"
          value={form.manifest_name}
          onChange={(v) => setForm({ ...form, manifest_name: v })}
        />
        <FieldTextarea
          label="Meta Description"
          value={form.meta_description}
          onChange={(v) => setForm({ ...form, meta_description: v })}
          rows={2}
        />
        <FieldTextarea
          label="OpenGraph Description"
          value={form.og_description}
          onChange={(v) => setForm({ ...form, og_description: v })}
          rows={2}
        />
        <FieldInput
          label="OpenGraph Title"
          value={form.og_title}
          onChange={(v) => setForm({ ...form, og_title: v })}
        />
        <FieldInput
          label="OpenGraph Image URL"
          value={form.og_image_url}
          onChange={(v) => setForm({ ...form, og_image_url: v })}
          placeholder="https://... or /assets/images/..."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <FieldInput
          label="Dark Theme Bg"
          type="color"
          value={form.theme_color_dark}
          onChange={(v) => setForm({ ...form, theme_color_dark: v })}
        />
        <FieldInput
          label="Light Theme Bg"
          type="color"
          value={form.theme_color_light}
          onChange={(v) => setForm({ ...form, theme_color_light: v })}
        />
        <FieldInput
          label="Dark Accent"
          type="color"
          value={form.accent_dark}
          onChange={(v) => setForm({ ...form, accent_dark: v })}
        />
        <FieldInput
          label="Light Accent"
          type="color"
          value={form.accent_light}
          onChange={(v) => setForm({ ...form, accent_light: v })}
        />
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-300">Default Theme</label>
          <select
            value={form.default_theme}
            onChange={(e) => setForm({ ...form, default_theme: e.target.value as SiteSettingsContent['default_theme'] })}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
          >
            <option value="dark">Dark (Default)</option>
            <option value="light">Light</option>
            <option value="system">System</option>
          </select>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <FieldToggle
          label="Scroll Progress Bar"
          checked={form.scroll_progress_enabled}
          onChange={(v) => setForm({ ...form, scroll_progress_enabled: v })}
        />
        <FieldToggle
          label="Back-to-Top Button"
          checked={form.back_to_top_enabled}
          onChange={(v) => setForm({ ...form, back_to_top_enabled: v })}
        />
        <FieldToggle
          label="Ambient Motion Canvas"
          checked={form.motion_bg_enabled}
          onChange={(v) => setForm({ ...form, motion_bg_enabled: v })}
          hint="Keep off for Day-1 parity"
        />
      </div>

      <FieldTextarea
        label="Motion Canvas Tokens (format: TEXT|pass or code or ink, one per line)"
        value={tokensText}
        onChange={setTokensText}
        rows={5}
      />
    </PanelCard>
  );
}

export function HeaderNavEditor({ draft, onRefresh, onSaveState, onUndoRegister }: EditorSharedProps) {
  const section = getSectionRow(draft, 'header');
  const [headerForm, setHeaderForm] = useState<HeaderContent>(draft.header);
  const [newNav, setNewNav] = useState({ label: '', href: '#' });

  async function saveHeader() {
    onSaveState('saving');
    try {
      await updateSectionDraftAction({
        section_key: 'header',
        eyebrow: section.eyebrow,
        title_html: section.title_html,
        subtitle: section.subtitle,
        is_visible: section.is_visible,
        content_json: { ...headerForm },
      });
      await onRefresh();
      onSaveState('saved');
    } catch (e) {
      onSaveState('error', e instanceof Error ? e.message : 'Save failed');
    }
  }

  return (
    <div className="space-y-6">
      <PanelCard
        title="Header & Action Buttons"
        actions={
          <button
            type="button"
            onClick={saveHeader}
            className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
          >
            Save Header
          </button>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <FieldInput
            label="Brand Wordmark"
            value={headerForm.brand_name}
            onChange={(v) => setHeaderForm({ ...headerForm, brand_name: v })}
            maxLength={32}
          />
          <FieldInput
            label="Brand Aria Label"
            value={headerForm.brand_aria_label}
            onChange={(v) => setHeaderForm({ ...headerForm, brand_aria_label: v })}
          />
          <FieldInput
            label="CV Button Label"
            value={headerForm.cv_button_label}
            onChange={(v) => setHeaderForm({ ...headerForm, cv_button_label: v })}
          />
          <FieldInput
            label="Hire CTA Label"
            value={headerForm.hire_button_label}
            onChange={(v) => setHeaderForm({ ...headerForm, hire_button_label: v })}
          />
          <FieldInput
            label="Hire CTA Href"
            value={headerForm.hire_button_href}
            onChange={(v) => setHeaderForm({ ...headerForm, hire_button_href: v })}
          />
          <FieldToggle
            label="Show Theme Toggle Button"
            checked={headerForm.show_theme_toggle}
            onChange={(v) => setHeaderForm({ ...headerForm, show_theme_toggle: v })}
          />
        </div>
      </PanelCard>

      <PanelCard title="Navigation Links (Drag to reorder)">
        <SortableList
          items={draft.navItems}
          onReorder={async (orderedIds) => {
            onSaveState('saving');
            try {
              await reorderDraftItemsAction('nav_items', orderedIds);
              await onRefresh();
              onSaveState('saved');
            } catch (e) {
              onSaveState('error', e instanceof Error ? e.message : 'Reorder failed');
            }
          }}
          renderItem={(item) => (
            <NavItemRowEditor
              item={item}
              onRefresh={onRefresh}
              onSaveState={onSaveState}
              onUndoRegister={onUndoRegister}
            />
          )}
        />

        <div className="flex flex-wrap items-end gap-2 rounded-lg border border-dashed border-slate-700 p-3">
          <div className="min-w-[140px] flex-1">
            <FieldInput label="New Link Label" value={newNav.label} onChange={(v) => setNewNav({ ...newNav, label: v })} />
          </div>
          <div className="min-w-[160px] flex-1">
            <FieldInput label="Target Href" value={newNav.href} onChange={(v) => setNewNav({ ...newNav, href: v })} />
          </div>
          <button
            type="button"
            onClick={async () => {
              if (!newNav.label.trim()) return;
              onSaveState('saving');
              try {
                await upsertDraftItemAction('nav_items', {
                  label: newNav.label,
                  href: newNav.href,
                  position: draft.navItems.length,
                  is_visible: true,
                });
                setNewNav({ label: '', href: '#' });
                await onRefresh();
                onSaveState('saved');
              } catch (e) {
                onSaveState('error', e instanceof Error ? e.message : 'Add failed');
              }
            }}
            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-500"
          >
            + Add Nav Link
          </button>
        </div>
      </PanelCard>
    </div>
  );
}

function NavItemRowEditor({
  item,
  onRefresh,
  onSaveState,
  onUndoRegister,
}: {
  item: PortfolioSnapshot['navItems'][number];
  onRefresh: () => Promise<void>;
  onSaveState: EditorSharedProps['onSaveState'];
  onUndoRegister: EditorSharedProps['onUndoRegister'];
}) {
  const [label, setLabel] = useState(item.label);
  const [href, setHref] = useState(item.href);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        aria-label="Nav label"
        className="w-36 rounded border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-100"
      />
      <input
        value={href}
        onChange={(e) => setHref(e.target.value)}
        aria-label="Nav href"
        className="min-w-[140px] flex-1 rounded border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-100"
      />
      <button
        type="button"
        onClick={async () => {
          onSaveState('saving');
          try {
            await upsertDraftItemAction('nav_items', { ...item, label, href });
            await onRefresh();
            onSaveState('saved');
          } catch (e) {
            onSaveState('error', e instanceof Error ? e.message : 'Update failed');
          }
        }}
        className="rounded border border-emerald-700 px-2.5 py-1 text-xs text-emerald-300 hover:bg-emerald-950/60"
      >
        Save
      </button>
      <button
        type="button"
        onClick={async () => {
          await toggleDraftVisibilityAction('nav_items', item.id, !item.is_visible);
          await onRefresh();
        }}
        className="rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-300"
      >
        {item.is_visible ? 'Hide' : 'Show'}
      </button>
      <ConfirmDeleteButton
        onConfirm={async () => {
          const res = await deleteDraftItemAction('nav_items', item.id);
          if (res.deletedItem) {
            const snap = res.deletedItem as Record<string, unknown>;
            onUndoRegister(`Deleted "${item.label}"`, async () => {
              await upsertDraftItemAction('nav_items', { ...snap, id: undefined });
              await onRefresh();
            });
          }
          await onRefresh();
        }}
      />
    </div>
  );
}

export function HeroEditor({ draft, onRefresh, onSaveState, onUndoRegister, onOpenMediaPicker }: EditorSharedProps) {
  const section = getSectionRow(draft, 'hero');
  const [heroForm, setHeroForm] = useState<HeroContent>(draft.hero);
  const [newStat, setNewStat] = useState({ value_text: '', numeric_count: '', suffix: '', label: '', is_highlight: false });

  async function saveHero() {
    onSaveState('saving');
    try {
      await updateSectionDraftAction({
        section_key: 'hero',
        eyebrow: section.eyebrow,
        title_html: section.title_html,
        subtitle: section.subtitle,
        is_visible: section.is_visible,
        content_json: { ...heroForm },
      });
      await onRefresh();
      onSaveState('saved');
    } catch (e) {
      onSaveState('error', e instanceof Error ? e.message : 'Save failed');
    }
  }

  return (
    <div className="space-y-6">
      <PanelCard
        title="Hero Copy, Profile Image & Release Badge"
        actions={
          <button
            type="button"
            onClick={saveHero}
            className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
          >
            Save Hero Section
          </button>
        }
      >
        <div className="grid gap-4 md:grid-cols-3">
          <FieldInput label="Experience Pill" value={heroForm.experience_pill} onChange={(v) => setHeroForm({ ...heroForm, experience_pill: v })} />
          <FieldInput label="Location Pill" value={heroForm.location_pill} onChange={(v) => setHeroForm({ ...heroForm, location_pill: v })} />
          <FieldInput label="Eyebrow" value={heroForm.eyebrow} onChange={(v) => setHeroForm({ ...heroForm, eyebrow: v })} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <FieldInput label="Headline Prefix" value={heroForm.headline_prefix} onChange={(v) => setHeroForm({ ...heroForm, headline_prefix: v })} />
          <FieldInput label="Headline Gradient Highlight" value={heroForm.headline_highlight} onChange={(v) => setHeroForm({ ...heroForm, headline_highlight: v })} />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-300">Hero Subtitle (Rich Text)</label>
          <RichTextEditor value={heroForm.subtitle_html} onChange={(html) => setHeroForm({ ...heroForm, subtitle_html: html })} />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <FieldInput label="Primary CTA Label" value={heroForm.cta_primary_label} onChange={(v) => setHeroForm({ ...heroForm, cta_primary_label: v })} />
          <FieldInput label="Primary CTA Href" value={heroForm.cta_primary_href} onChange={(v) => setHeroForm({ ...heroForm, cta_primary_href: v })} />
          <FieldInput label="CV CTA Label" value={heroForm.cta_cv_label} onChange={(v) => setHeroForm({ ...heroForm, cta_cv_label: v })} />
          <FieldInput label="Secondary CTA Label" value={heroForm.cta_secondary_label} onChange={(v) => setHeroForm({ ...heroForm, cta_secondary_label: v })} />
          <FieldInput label="Secondary CTA Href" value={heroForm.cta_secondary_href} onChange={(v) => setHeroForm({ ...heroForm, cta_secondary_href: v })} />
        </div>

        <div className="grid items-center gap-4 rounded-lg border border-slate-800 bg-slate-950/60 p-4 md:grid-cols-[100px_1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroForm.profile_image_url}
            alt={heroForm.profile_image_alt}
            className="h-24 w-20 rounded-lg border border-slate-700 object-cover object-top"
          />
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onOpenMediaPicker({
                    aspectHint: '4:5',
                    onSelect: (media) =>
                      setHeroForm((prev) => ({
                        ...prev,
                        profile_image_url: media.public_url,
                        profile_image_alt: prev.profile_image_alt || media.alt_text,
                      })),
                  })
                }
                className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-500"
              >
                Choose / Upload Profile Photo (4:5 Crop)
              </button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <FieldInput label="Image Alt Text" value={heroForm.profile_image_alt} onChange={(v) => setHeroForm({ ...heroForm, profile_image_alt: v })} />
              <FieldInput label="Release Status Label" value={heroForm.release_status_label} onChange={(v) => setHeroForm({ ...heroForm, release_status_label: v })} />
              <FieldInput label="Release Status Badge" value={heroForm.release_status_badge} onChange={(v) => setHeroForm({ ...heroForm, release_status_badge: v })} />
            </div>
          </div>
        </div>
      </PanelCard>

      <PanelCard title="Hero Metric Counters (Drag to reorder)">
        <SortableList
          items={draft.heroStats}
          onReorder={async (orderedIds) => {
            await reorderDraftItemsAction('hero_stats', orderedIds);
            await onRefresh();
          }}
          renderItem={(stat) => (
            <HeroStatRowEditor
              stat={stat}
              onRefresh={onRefresh}
              onSaveState={onSaveState}
              onUndoRegister={onUndoRegister}
            />
          )}
        />

        <div className="grid items-end gap-2 rounded-lg border border-dashed border-slate-700 p-3 md:grid-cols-6">
          <FieldInput label="Display Text" value={newStat.value_text} onChange={(v) => setNewStat({ ...newStat, value_text: v })} placeholder="20+" />
          <FieldInput label="Numeric Count" type="number" value={newStat.numeric_count} onChange={(v) => setNewStat({ ...newStat, numeric_count: v })} placeholder="20" />
          <FieldInput label="Suffix" value={newStat.suffix} onChange={(v) => setNewStat({ ...newStat, suffix: v })} placeholder="+" />
          <FieldInput label="Label" value={newStat.label} onChange={(v) => setNewStat({ ...newStat, label: v })} placeholder="Systems Tested" />
          <FieldToggle label="Highlight" checked={newStat.is_highlight} onChange={(v) => setNewStat({ ...newStat, is_highlight: v })} />
          <button
            type="button"
            onClick={async () => {
              if (!newStat.value_text.trim() || !newStat.label.trim()) return;
              onSaveState('saving');
              await upsertDraftItemAction('hero_stats', {
                value_text: newStat.value_text,
                numeric_count: newStat.numeric_count ? Number(newStat.numeric_count) : null,
                suffix: newStat.suffix,
                label: newStat.label,
                is_highlight: newStat.is_highlight,
                position: draft.heroStats.length,
                is_visible: true,
              });
              setNewStat({ value_text: '', numeric_count: '', suffix: '', label: '', is_highlight: false });
              await onRefresh();
              onSaveState('saved');
            }}
            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-500"
          >
            + Add Stat
          </button>
        </div>
      </PanelCard>
    </div>
  );
}

function HeroStatRowEditor({
  stat,
  onRefresh,
  onSaveState,
  onUndoRegister,
}: {
  stat: PortfolioSnapshot['heroStats'][number];
  onRefresh: () => Promise<void>;
  onSaveState: EditorSharedProps['onSaveState'];
  onUndoRegister: EditorSharedProps['onUndoRegister'];
}) {
  const [valText, setValText] = useState(stat.value_text);
  const [numCount, setNumCount] = useState(stat.numeric_count !== null ? String(stat.numeric_count) : '');
  const [suffix, setSuffix] = useState(stat.suffix);
  const [label, setLabel] = useState(stat.label);
  const [highlight, setHighlight] = useState(stat.is_highlight);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input value={valText} onChange={(e) => setValText(e.target.value)} className="w-20 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs" placeholder="Text" />
      <input type="number" value={numCount} onChange={(e) => setNumCount(e.target.value)} className="w-20 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs" placeholder="Count" />
      <input value={suffix} onChange={(e) => setSuffix(e.target.value)} className="w-16 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs" placeholder="Suffix" />
      <input value={label} onChange={(e) => setLabel(e.target.value)} className="min-w-[140px] flex-1 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs" placeholder="Label" />
      <label className="flex items-center gap-1 text-xs text-slate-300">
        <input type="checkbox" checked={highlight} onChange={(e) => setHighlight(e.target.checked)} />
        Accent
      </label>
      <button
        type="button"
        onClick={async () => {
          onSaveState('saving');
          await upsertDraftItemAction('hero_stats', {
            id: stat.id,
            value_text: valText,
            numeric_count: numCount ? Number(numCount) : null,
            suffix,
            label,
            is_highlight: highlight,
            position: stat.position,
            is_visible: stat.is_visible,
          });
          await onRefresh();
          onSaveState('saved');
        }}
        className="rounded border border-emerald-700 px-2.5 py-1 text-xs text-emerald-300"
      >
        Save
      </button>
      <ConfirmDeleteButton
        onConfirm={async () => {
          const res = await deleteDraftItemAction('hero_stats', stat.id);
          if (res.deletedItem) {
            const snap = res.deletedItem as Record<string, unknown>;
            onUndoRegister(`Deleted stat "${stat.label}"`, async () => {
              await upsertDraftItemAction('hero_stats', { ...snap, id: undefined });
              await onRefresh();
            });
          }
          await onRefresh();
        }}
      />
    </div>
  );
}

export function ToolsBarEditor({ draft, onRefresh, onSaveState }: EditorSharedProps) {
  const section = getSectionRow(draft, 'tools_bar');
  const [label, setLabel] = useState(draft.toolsBarLabel);
  const [newTool, setNewTool] = useState({ name: '', icon_key: 'code' });

  return (
    <PanelCard
      title="QA Stack & Tools Marquee Bar"
      actions={
        <button
          type="button"
          onClick={async () => {
            onSaveState('saving');
            await updateSectionDraftAction({
              section_key: 'tools_bar',
              eyebrow: section.eyebrow,
              title_html: section.title_html,
              subtitle: section.subtitle,
              is_visible: section.is_visible,
              content_json: { label },
            });
            await onRefresh();
            onSaveState('saved');
          }}
          className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
        >
          Save Bar Label
        </button>
      }
    >
      <FieldInput label="Bar Prefix Label" value={label} onChange={setLabel} />
      <SortableList
        items={draft.toolsBarItems}
        onReorder={async (orderedIds) => {
          await reorderDraftItemsAction('tools_bar_items', orderedIds);
          await onRefresh();
        }}
        renderItem={(tool) => (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-200">
              {tool.name} <span className="text-slate-500">({tool.icon_key})</span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await toggleDraftVisibilityAction('tools_bar_items', tool.id, !tool.is_visible);
                  await onRefresh();
                }}
                className="rounded border border-slate-700 px-2 py-1 text-xs text-slate-300"
              >
                {tool.is_visible ? 'Hide' : 'Show'}
              </button>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  await deleteDraftItemAction('tools_bar_items', tool.id);
                  await onRefresh();
                }}
              />
            </div>
          </div>
        )}
      />

      <div className="grid items-end gap-2 rounded-lg border border-dashed border-slate-700 p-3 md:grid-cols-3">
        <FieldInput label="Tool Name" value={newTool.name} onChange={(v) => setNewTool({ ...newTool, name: v })} />
        <IconKeySelect value={newTool.icon_key} onChange={(v) => setNewTool({ ...newTool, icon_key: v })} />
        <button
          type="button"
          onClick={async () => {
            if (!newTool.name.trim()) return;
            await upsertDraftItemAction('tools_bar_items', {
              name: newTool.name,
              icon_key: newTool.icon_key,
              position: draft.toolsBarItems.length,
              is_visible: true,
            });
            setNewTool({ name: '', icon_key: 'code' });
            await onRefresh();
          }}
          className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-500"
        >
          + Add Tool
        </button>
      </div>
    </PanelCard>
  );
}

export function AboutEditor({ draft, onRefresh, onSaveState }: EditorSharedProps) {
  const section = getSectionRow(draft, 'about');
  const [aboutForm, setAboutForm] = useState<AboutContent>(draft.about);
  const [newFact, setNewFact] = useState({ label: '', value: '', href: '', is_accent: false });
  const [newCard, setNewCard] = useState({ icon_key: 'shield', title: '', description: '' });

  async function saveAboutSection(meta = { eyebrow: section.eyebrow, title_html: section.title_html, subtitle: section.subtitle, is_visible: section.is_visible }) {
    onSaveState('saving');
    try {
      await updateSectionDraftAction({
        section_key: 'about',
        ...meta,
        content_json: { ...aboutForm },
      });
      await onRefresh();
      onSaveState('saved');
    } catch (e) {
      onSaveState('error', e instanceof Error ? e.message : 'Save failed');
    }
  }

  return (
    <div className="space-y-6">
      <PanelCard
        title="About Narrative & Section Header"
        actions={
          <button
            type="button"
            onClick={() => saveAboutSection()}
            className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
          >
            Save About Copy
          </button>
        }
      >
        <SectionHeaderEditor sectionKey="about" draft={draft} showSubtitle={false} onSave={saveAboutSection} />
        <FieldInput label="Facts Box Title" value={aboutForm.facts_title} onChange={(v) => setAboutForm({ ...aboutForm, facts_title: v })} />
        <div className="space-y-3">
          {aboutForm.paragraphs_html.map((p, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Paragraph #{idx + 1}</span>
                {aboutForm.paragraphs_html.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setAboutForm({
                        ...aboutForm,
                        paragraphs_html: aboutForm.paragraphs_html.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-xs text-red-400 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
              <RichTextEditor
                value={p}
                onChange={(html) => {
                  const next = [...aboutForm.paragraphs_html];
                  next[idx] = html;
                  setAboutForm({ ...aboutForm, paragraphs_html: next });
                }}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => setAboutForm({ ...aboutForm, paragraphs_html: [...aboutForm.paragraphs_html, 'New paragraph'] })}
            className="rounded border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
          >
            + Add Paragraph
          </button>
        </div>
      </PanelCard>

      <PanelCard title="Quick Facts Panel (Drag to reorder)">
        <SortableList
          items={draft.aboutFacts}
          onReorder={async (orderedIds) => {
            await reorderDraftItemsAction('about_facts', orderedIds);
            await onRefresh();
          }}
          renderItem={(f) => (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-semibold text-slate-200">{f.label}:</span>{' '}
                <span className={f.is_accent ? 'text-emerald-400' : 'text-slate-300'}>{f.value}</span>
              </div>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  await deleteDraftItemAction('about_facts', f.id);
                  await onRefresh();
                }}
              />
            </div>
          )}
        />
        <div className="grid items-end gap-2 rounded-lg border border-dashed border-slate-700 p-3 md:grid-cols-5">
          <FieldInput label="Label" value={newFact.label} onChange={(v) => setNewFact({ ...newFact, label: v })} />
          <FieldInput label="Value" value={newFact.value} onChange={(v) => setNewFact({ ...newFact, value: v })} />
          <FieldInput label="Link Href (optional)" value={newFact.href} onChange={(v) => setNewFact({ ...newFact, href: v })} />
          <FieldToggle label="Accent Text" checked={newFact.is_accent} onChange={(v) => setNewFact({ ...newFact, is_accent: v })} />
          <button
            type="button"
            onClick={async () => {
              if (!newFact.label.trim() || !newFact.value.trim()) return;
              await upsertDraftItemAction('about_facts', {
                label: newFact.label,
                value: newFact.value,
                href: newFact.href.trim() || null,
                is_accent: newFact.is_accent,
                position: draft.aboutFacts.length,
                is_visible: true,
              });
              setNewFact({ label: '', value: '', href: '', is_accent: false });
              await onRefresh();
            }}
            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white"
          >
            + Add Fact
          </button>
        </div>
      </PanelCard>

      <PanelCard title="How I Ensure Quality Cards (Drag to reorder)">
        <SortableList
          items={draft.aboutCards}
          onReorder={async (orderedIds) => {
            await reorderDraftItemsAction('about_cards', orderedIds);
            await onRefresh();
          }}
          renderItem={(c) => (
            <div className="flex flex-wrap items-start justify-between gap-2 text-xs">
              <div>
                <p className="font-semibold text-slate-100">{c.title}</p>
                <p className="mt-0.5 text-slate-400">{c.description}</p>
              </div>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  await deleteDraftItemAction('about_cards', c.id);
                  await onRefresh();
                }}
              />
            </div>
          )}
        />
        <div className="grid items-end gap-2 rounded-lg border border-dashed border-slate-700 p-3 md:grid-cols-3">
          <IconKeySelect value={newCard.icon_key} onChange={(v) => setNewCard({ ...newCard, icon_key: v })} />
          <FieldInput label="Card Title" value={newCard.title} onChange={(v) => setNewCard({ ...newCard, title: v })} />
          <FieldInput label="Description" value={newCard.description} onChange={(v) => setNewCard({ ...newCard, description: v })} />
        </div>
        <button
          type="button"
          onClick={async () => {
            if (!newCard.title.trim() || !newCard.description.trim()) return;
            await upsertDraftItemAction('about_cards', {
              ...newCard,
              position: draft.aboutCards.length,
              is_visible: true,
            });
            setNewCard({ icon_key: 'shield', title: '', description: '' });
            await onRefresh();
          }}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
        >
          + Add Principle Card
        </button>
      </PanelCard>
    </div>
  );
}

export function ContactEditor({ draft, onRefresh, onSaveState }: EditorSharedProps) {
  const section = getSectionRow(draft, 'contact');
  const [contactForm, setContactForm] = useState<ContactContent>(draft.contact);
  const [newCard, setNewCard] = useState({
    card_type: 'custom' as 'phone' | 'email' | 'github' | 'location' | 'custom',
    label: '',
    value: '',
    href: '',
    enable_copy: false,
    status_badge: '',
    is_external: false,
  });

  async function saveContact(meta = { eyebrow: section.eyebrow, title_html: section.title_html, subtitle: section.subtitle, is_visible: section.is_visible }) {
    onSaveState('saving');
    await updateSectionDraftAction({
      section_key: 'contact',
      ...meta,
      content_json: { ...contactForm },
    });
    await onRefresh();
    onSaveState('saved');
  }

  return (
    <div className="space-y-6">
      <PanelCard
        title="Contact Section Settings"
        actions={
          <button type="button" onClick={() => saveContact()} className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white">
            Save Contact Copy
          </button>
        }
      >
        <SectionHeaderEditor sectionKey="contact" draft={draft} showSubtitle={false} onSave={saveContact} />
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Availability Status</label>
            <select
              value={contactForm.availability_status}
              onChange={(e) => setContactForm({ ...contactForm, availability_status: e.target.value as ContactContent['availability_status'] })}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            >
              <option value="Available">Available</option>
              <option value="Busy">Busy</option>
              <option value="Not looking">Not looking</option>
            </select>
          </div>
          <FieldInput label="Contact Box Heading" value={contactForm.heading} onChange={(v) => setContactForm({ ...contactForm, heading: v })} />
          <FieldInput label="Location Label" value={contactForm.location_label} onChange={(v) => setContactForm({ ...contactForm, location_label: v })} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-300">Lead Copy</label>
          <RichTextEditor value={contactForm.lead_html} onChange={(html) => setContactForm({ ...contactForm, lead_html: html })} />
        </div>
      </PanelCard>

      <PanelCard title="Contact Cards">
        <SortableList
          items={draft.contactCards}
          onReorder={async (ids) => {
            await reorderDraftItemsAction('contact_cards', ids);
            await onRefresh();
          }}
          renderItem={(c) => (
            <div className="flex items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-semibold text-slate-100">{c.label}:</span>{' '}
                <span className="text-slate-300">{c.value}</span>{' '}
                {c.status_badge && <span className="rounded bg-emerald-950 px-1.5 py-0.5 text-emerald-300">{c.status_badge}</span>}
              </div>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  await deleteDraftItemAction('contact_cards', c.id);
                  await onRefresh();
                }}
              />
            </div>
          )}
        />
        <div className="grid gap-2 rounded-lg border border-dashed border-slate-700 p-3 md:grid-cols-3">
          <FieldInput label="Label" value={newCard.label} onChange={(v) => setNewCard({ ...newCard, label: v })} />
          <FieldInput label="Value" value={newCard.value} onChange={(v) => setNewCard({ ...newCard, value: v })} />
          <FieldInput label="Href (optional)" value={newCard.href} onChange={(v) => setNewCard({ ...newCard, href: v })} />
          <FieldInput label="Badge (optional)" value={newCard.status_badge} onChange={(v) => setNewCard({ ...newCard, status_badge: v })} />
          <FieldToggle label="Enable Copy Button" checked={newCard.enable_copy} onChange={(v) => setNewCard({ ...newCard, enable_copy: v })} />
          <button
            type="button"
            onClick={async () => {
              if (!newCard.label.trim() || !newCard.value.trim()) return;
              await upsertDraftItemAction('contact_cards', {
                card_type: newCard.card_type,
                label: newCard.label,
                value: newCard.value,
                href: newCard.href.trim() || null,
                copy_value: newCard.enable_copy ? newCard.value : null,
                enable_copy: newCard.enable_copy,
                status_badge: newCard.status_badge.trim() || null,
                is_external: newCard.is_external,
                position: draft.contactCards.length,
                is_visible: true,
              });
              setNewCard({ card_type: 'custom', label: '', value: '', href: '', enable_copy: false, status_badge: '', is_external: false });
              await onRefresh();
            }}
            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white"
          >
            + Add Contact Card
          </button>
        </div>
      </PanelCard>
    </div>
  );
}

export function FooterEditor({ draft, onRefresh, onSaveState }: EditorSharedProps) {
  const section = getSectionRow(draft, 'footer');
  const [footerForm, setFooterForm] = useState<FooterContent>(draft.footer);
  const [newLink, setNewLink] = useState({ label: '', href: '', is_external: false, is_cv_download: false });

  return (
    <div className="space-y-6">
      <PanelCard
        title="Footer Copy"
        actions={
          <button
            type="button"
            onClick={async () => {
              onSaveState('saving');
              await updateSectionDraftAction({
                section_key: 'footer',
                eyebrow: section.eyebrow,
                title_html: section.title_html,
                subtitle: section.subtitle,
                is_visible: section.is_visible,
                content_json: { ...footerForm },
              });
              await onRefresh();
              onSaveState('saved');
            }}
            className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white"
          >
            Save Footer
          </button>
        }
      >
        <div className="grid gap-4 md:grid-cols-3">
          <FieldInput label="Copyright Owner" value={footerForm.copyright_owner} onChange={(v) => setFooterForm({ ...footerForm, copyright_owner: v })} />
          <FieldInput label="Role Title" value={footerForm.role_title} onChange={(v) => setFooterForm({ ...footerForm, role_title: v })} />
          <FieldInput label="Tagline" value={footerForm.tagline} onChange={(v) => setFooterForm({ ...footerForm, tagline: v })} />
        </div>
      </PanelCard>

      <PanelCard title="Footer Links (Drag to reorder)">
        <SortableList
          items={draft.footerLinks}
          onReorder={async (ids) => {
            await reorderDraftItemsAction('footer_links', ids);
            await onRefresh();
          }}
          renderItem={(l) => (
            <div className="flex items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-medium text-slate-100">{l.label}</span>{' '}
                <span className="text-slate-400">({l.href})</span>
              </div>
              <ConfirmDeleteButton
                onConfirm={async () => {
                  await deleteDraftItemAction('footer_links', l.id);
                  await onRefresh();
                }}
              />
            </div>
          )}
        />
        <div className="grid gap-2 rounded-lg border border-dashed border-slate-700 p-3 md:grid-cols-4">
          <FieldInput label="Link Label" value={newLink.label} onChange={(v) => setNewLink({ ...newLink, label: v })} />
          <FieldInput label="Href" value={newLink.href} onChange={(v) => setNewLink({ ...newLink, href: v })} />
          <FieldToggle label="CV Download" checked={newLink.is_cv_download} onChange={(v) => setNewLink({ ...newLink, is_cv_download: v })} />
          <button
            type="button"
            onClick={async () => {
              if (!newLink.label.trim() || !newLink.href.trim()) return;
              await upsertDraftItemAction('footer_links', {
                ...newLink,
                position: draft.footerLinks.length,
                is_visible: true,
              });
              setNewLink({ label: '', href: '', is_external: false, is_cv_download: false });
              await onRefresh();
            }}
            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white"
          >
            + Add Footer Link
          </button>
        </div>
      </PanelCard>
    </div>
  );
}
