'use client';

import { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        bulletList: false,
        orderedList: false,
        codeBlock: false,
        horizontalRule: false,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: 'noopener noreferrer',
          target: '_blank',
        },
      }),
    ],
    content: value || '',
    editorProps: {
      attributes: {
        class:
          'min-h-[84px] rounded-b-lg border border-t-0 border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-500',
        'aria-label': placeholder || 'Rich text editor',
      },
    },
    onUpdate: ({ editor: ed }) => {
      let html = ed.getHTML();
      // Unwrap single outer <p> when editing inline copy like Hero subtitle or bullet points
      const singleP = html.match(/^<p>([\s\S]*)<\/p>$/);
      if (singleP && !singleP[1]!.includes('</p><p>')) {
        html = singleP[1]!;
      }
      onChange(html);
    },
  });

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    const normalizedCurrent = current.replace(/^<p>([\s\S]*)<\/p>$/, '$1');
    if (value !== current && value !== normalizedCurrent) {
      editor.commands.setContent(value || '', { emitUpdate: false });
    }
  }, [value, editor]);

  if (!editor) {
    return (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
      />
    );
  }

  const toggleLink = () => {
    const prevUrl = editor.getAttributes('link').href as string | undefined;
    const nextUrl = window.prompt('Enter safe URL (https://, mailto:, tel:, or #anchor):', prevUrl || 'https://');
    if (nextUrl === null) return;
    if (nextUrl.trim() === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    const clean = nextUrl.trim();
    if (!/^(https?:|mailto:|tel:|#|\/)/i.test(clean)) {
      window.alert('Only https, http, mailto, tel, /, or # URLs are allowed.');
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: clean }).run();
  };

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center gap-1 rounded-t-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`rounded px-2 py-1 font-semibold ${
            editor.isActive('bold') ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          Bold
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`rounded px-2 py-1 italic ${
            editor.isActive('italic') ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          Highlight / Italic
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCode().run()}
          className={`rounded px-2 py-1 font-mono ${
            editor.isActive('code') ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          Code
        </button>
        <button
          type="button"
          onClick={toggleLink}
          className={`rounded px-2 py-1 ${
            editor.isActive('link') ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          Link
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
