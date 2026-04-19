import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import Placeholder from '@tiptap/extension-placeholder'
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  Heading1, Heading2, Heading3,
  List, ListOrdered, CheckSquare,
  Quote, Code, Minus, Undo, Redo,
} from 'lucide-react'

function ToolbarButton({ onClick, active, children, title }) {
  return (
    <button
      type="button"
      className={`tb-btn${active ? ' active' : ''}`}
      onClick={onClick}
      title={title}
    >
      {children}
    </button>
  )
}

/**
 * RichEditor — TipTap-powered Notion-style rich text editor.
 *
 * Props:
 *  content    — TipTap JSON content (or null)
 *  onChange   — called with TipTap JSON after debounced changes
 *  placeholder — placeholder text string
 *  debounce   — ms to debounce onChange (default 600)
 */
export default function RichEditor({
  content,
  onChange,
  placeholder = 'Start writing notes, requirements, or tasks…',
  debounce = 600,
}) {
  const debounceRef = useRef(null)
  const [saveState, setSaveState] = useState('idle') // idle | saving | saved

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder }),
    ],
    content: content ?? undefined,
    onUpdate: ({ editor }) => {
      setSaveState('saving')
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        onChange?.(editor.getJSON())
        setSaveState('saved')
        setTimeout(() => setSaveState('idle'), 2000)
      }, debounce)
    },
  })

  // Sync external content changes (e.g. switching pages)
  useEffect(() => {
    if (!editor) return
    const curr = JSON.stringify(editor.getJSON())
    const next = JSON.stringify(content)
    if (curr !== next) {
      editor.commands.setContent(content ?? '', false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content])

  if (!editor) return null

  const cmd = (fn) => (e) => {
    e.preventDefault()
    fn()
    editor.commands.focus()
  }

  return (
    <div className="rich-editor-wrap">
      {/* Toolbar */}
      <div className="rich-toolbar">
        {/* History */}
        <div className="flex gap-1">
          <ToolbarButton
            title="Undo"
            onClick={cmd(() => editor.chain().undo().run())}
          >
            <Undo size={13} />
          </ToolbarButton>
          <ToolbarButton
            title="Redo"
            onClick={cmd(() => editor.chain().redo().run())}
          >
            <Redo size={13} />
          </ToolbarButton>
        </div>

        <div className="rich-toolbar-sep" />

        {/* Text formatting */}
        <div className="flex gap-1">
          <ToolbarButton
            title="Bold"
            active={editor.isActive('bold')}
            onClick={cmd(() => editor.chain().toggleBold().run())}
          >
            <Bold size={13} />
          </ToolbarButton>
          <ToolbarButton
            title="Italic"
            active={editor.isActive('italic')}
            onClick={cmd(() => editor.chain().toggleItalic().run())}
          >
            <Italic size={13} />
          </ToolbarButton>
          <ToolbarButton
            title="Underline"
            active={editor.isActive('underline')}
            onClick={cmd(() => editor.chain().toggleUnderline().run())}
          >
            <UnderlineIcon size={13} />
          </ToolbarButton>
          <ToolbarButton
            title="Strikethrough"
            active={editor.isActive('strike')}
            onClick={cmd(() => editor.chain().toggleStrike().run())}
          >
            <Strikethrough size={13} />
          </ToolbarButton>
        </div>

        <div className="rich-toolbar-sep" />

        {/* Headings */}
        <div className="flex gap-1">
          <ToolbarButton
            title="Heading 1"
            active={editor.isActive('heading', { level: 1 })}
            onClick={cmd(() => editor.chain().toggleHeading({ level: 1 }).run())}
          >
            <Heading1 size={13} />
          </ToolbarButton>
          <ToolbarButton
            title="Heading 2"
            active={editor.isActive('heading', { level: 2 })}
            onClick={cmd(() => editor.chain().toggleHeading({ level: 2 }).run())}
          >
            <Heading2 size={13} />
          </ToolbarButton>
          <ToolbarButton
            title="Heading 3"
            active={editor.isActive('heading', { level: 3 })}
            onClick={cmd(() => editor.chain().toggleHeading({ level: 3 }).run())}
          >
            <Heading3 size={13} />
          </ToolbarButton>
        </div>

        <div className="rich-toolbar-sep" />

        {/* Lists */}
        <div className="flex gap-1">
          <ToolbarButton
            title="Bullet list"
            active={editor.isActive('bulletList')}
            onClick={cmd(() => editor.chain().toggleBulletList().run())}
          >
            <List size={13} />
          </ToolbarButton>
          <ToolbarButton
            title="Numbered list"
            active={editor.isActive('orderedList')}
            onClick={cmd(() => editor.chain().toggleOrderedList().run())}
          >
            <ListOrdered size={13} />
          </ToolbarButton>
          <ToolbarButton
            title="Task list"
            active={editor.isActive('taskList')}
            onClick={cmd(() => editor.chain().toggleTaskList().run())}
          >
            <CheckSquare size={13} />
          </ToolbarButton>
        </div>

        <div className="rich-toolbar-sep" />

        {/* Extras */}
        <div className="flex gap-1">
          <ToolbarButton
            title="Blockquote"
            active={editor.isActive('blockquote')}
            onClick={cmd(() => editor.chain().toggleBlockquote().run())}
          >
            <Quote size={13} />
          </ToolbarButton>
          <ToolbarButton
            title="Code"
            active={editor.isActive('code')}
            onClick={cmd(() => editor.chain().toggleCode().run())}
          >
            <Code size={13} />
          </ToolbarButton>
          <ToolbarButton
            title="Divider"
            onClick={cmd(() => editor.chain().setHorizontalRule().run())}
          >
            <Minus size={13} />
          </ToolbarButton>
        </div>

        {/* Save indicator */}
        <div className="ml-auto">
          <span
            className={`save-indicator${saveState === 'saved' ? ' saved' : ''}`}
          >
            {saveState === 'saving' && 'Saving…'}
            {saveState === 'saved' && '✓ Saved'}
          </span>
        </div>
      </div>

      {/* Editor body */}
      <EditorContent editor={editor} />
    </div>
  )
}
