"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { Editor } from "@tiptap/react";
import { LuBold, LuCode, LuItalic, LuList, LuListOrdered, LuQuote, LuStrikethrough } from "react-icons/lu";

const toolkit = StarterKit.configure({
  link: false,
  heading: { levels: [2, 3, 4] },
});

const tools = [
  { name: "Bold", mark: "bold", Icon: LuBold, apply: (e: Editor) => e.chain().focus().toggleBold().run() },
  { name: "Italic", mark: "italic", Icon: LuItalic, apply: (e: Editor) => e.chain().focus().toggleItalic().run() },
  { name: "Strikethrough", mark: "strike", Icon: LuStrikethrough, apply: (e: Editor) => e.chain().focus().toggleStrike().run() },
  { name: "Bulleted list", mark: "bulletList", Icon: LuList, apply: (e: Editor) => e.chain().focus().toggleBulletList().run() },
  { name: "Numbered list", mark: "orderedList", Icon: LuListOrdered, apply: (e: Editor) => e.chain().focus().toggleOrderedList().run() },
  { name: "Quote", mark: "blockquote", Icon: LuQuote, apply: (e: Editor) => e.chain().focus().toggleBlockquote().run() },
  { name: "Code block", mark: "codeBlock", Icon: LuCode, apply: (e: Editor) => e.chain().focus().toggleCodeBlock().run() },
];

export default function RichEditor({
  initial = "", label, hint, onChange,
}: {
  initial?: string;
  label: string;
  hint: string;
  onChange: (value: string) => void;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [toolkit],
    content: initial,
    editorProps: {
      attributes: {
        role: "textbox", "aria-label": label, "aria-multiline": "true",
        "data-placeholder": hint, "aria-placeholder": hint, "aria-required": "true",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });
  const active = useEditorState({
    editor,
    selector: ({ editor }) => tools.map(({ mark }) => editor?.isActive(mark) ?? false),
  });

  return (
    <div className="pz-editor">
      <div role="group" aria-label={`${label} formatting`} className="pz-editor-bar">
        {tools.map(({ name, Icon, apply }, index) => (
          <button key={name} type="button" title={name} aria-label={name} aria-pressed={active?.[index] ?? false}
            disabled={!editor} onClick={() => { if (editor) apply(editor); }}>
            <Icon aria-hidden="true" />
          </button>
        ))}
      </div>
      <EditorContent className="pz-rich" editor={editor} />
    </div>
  );
}
