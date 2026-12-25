import React, { useEffect, useRef, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import Placeholder from '@tiptap/extension-placeholder'
import Link from '@tiptap/extension-link'
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  Heading1, Heading2, Heading3,
  List, ListOrdered, CheckSquare,
  Quote, Code, Minus, Undo, Redo,
  Link as LinkIcon, Link2Off, ExternalLink,
  LayoutList,
} from 'lucide-react'
import TableOfContents from './TableOfContents.jsx'

function ToolbarButton({ onClick, active, children, title, style }) {
  return (
    <button
      type="button"
      className={`tb-btn${active ? ' active' : ''}`}
      onClick={onClick}
      title={title}
      style={style}
    >
      {children}
    </button>
  )
}

// ── Inline link popover ───────────────────────────────────────────────────────
function LinkPopover({ mode, onConfirm, onClose }) {
  const urlRef = useRef(null)
  const [url, setUrl] = useState('')
  const [text, setText] = useState('')

  useEffect(() => {
    urlRef.current?.focus()
  }, [])

  const handleKey = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); submit() }
    if (e.key === 'Escape') onClose()
  }

  const submit = () => {
    const trimmed = url.trim()
    if (!trimmed) { onClose(); return }
    const href = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`
    onConfirm({ href, text: text.trim() || null })
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: 'calc(100% + 6px)',
        left: 0,
        zIndex: 200,
        background: 'var(--bg-overlay)',
        border: '1px solid var(--border-hover)',
        borderRadius: 10,
        padding: '14px 16px',
        minWidth: 300,
        boxShadow: '0 8px 32px rgba(0,0,0,0.45)',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
      onKeyDown={handleKey}
    >
      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {mode === 'standalone' ? 'Insert standalone link' : 'Insert / edit link'}
      </div>

      {mode === 'standalone' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Link text (optional label)</label>
          <input
            className="input"
            placeholder="Label shown next to icon (optional)"
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={{ fontSize: 12 }}
          />
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <label style={{ fontSize: 11, color: 'var(--text-secondary)' }}>URL</label>
        <input
          ref={urlRef}
          className="input"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          style={{ fontSize: 12 }}
        />
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-primary btn-sm" onClick={submit}>
          {mode === 'standalone' ? 'Insert' : 'Apply'}
        </button>
      </div>
    </div>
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
  const [saveState, setSaveState]   = useState('idle') // idle | saving | saved
  const [headings,  setHeadings]    = useState([])
  const [tocOpen,   setTocOpen]     = useState(false)

  // link popover state: null | 'text' | 'standalone'
  const [linkPopover, setLinkPopover] = useState(null)
  const linkBtnRef = useRef(null)
  const standaloneBtnRef = useRef(null)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder }),
      Link.configure({
        openOnClick: false,       // let user click without navigating in editor
        autolink: true,
        HTMLAttributes: {
          target: '_blank',
          rel: 'noopener noreferrer',
        },
      }),
    ],
    content: content ?? undefined,
    onCreate: ({ editor }) => {
      extractHeadings(editor)
    },
    onUpdate: ({ editor }) => {
      extractHeadings(editor)
      setSaveState('saving')
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        debounceRef.current = null
        onChange?.(editor.getJSON())
        setSaveState('saved')
        setTimeout(() => setSaveState('idle'), 2000)
      }, debounce)
    },
  })

  // Parse headings for the TOC (always, so panel has data when opened)
  const extractHeadings = (editorInstance) => {
    const newHeadings = []
    editorInstance.state.doc.descendants((node, pos) => {
      if (node.type.name === 'heading') {
        newHeadings.push({
          level: node.attrs.level,
          text:  node.textContent,
          pos,
        })
      }
    })
    setHeadings(newHeadings)
  }

  // Sync external content changes (e.g. switching pages)
  useEffect(() => {
    // Mid-typing, what's on screen is newer than anything arriving from outside
    if (!editor || debounceRef.current) return
    const curr = JSON.stringify(editor.getJSON())
    const next = JSON.stringify(content)
    if (curr !== next) {
      editor.commands.setContent(content ?? '', false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content])

  // Close popover on outside click
  useEffect(() => {
    if (!linkPopover) return
    const handler = (e) => {
      const popover = document.getElementById('link-popover-wrap')
      if (popover && !popover.contains(e.target)) setLinkPopover(null)
    }
    setTimeout(() => document.addEventListener('mousedown', handler), 0)
    return () => document.removeEventListener('mousedown', handler)
  }, [linkPopover])

  if (!editor) return null

  const cmd = (fn) => (e) => {
    e.preventDefault()
    fn()
    editor.commands.focus()
  }

  const isLinkActive = editor.isActive('link')

  // ── Link handlers ────────────────────────────────────────────────────────
  const handleLinkConfirm = ({ href, text: labelText }) => {
    setLinkPopover(null)
    if (linkPopover === 'text') {
      // Wrap selected text / set link on selection
      const { empty } = editor.state.selection
      if (empty) {
        // Nothing selected — insert "link" as text + link mark
        editor.chain().focus().insertContent({
          type: 'text',
          text: labelText || href,
          marks: [{ type: 'link', attrs: { href } }],
        }).run()
      } else {
        editor.chain().focus().extendMarkRange('link').setLink({ href }).run()
      }
    } else if (linkPopover === 'standalone') {
      // Insert an icon + optional label as a linked node
      const displayText = labelText ? `🔗 ${labelText}` : '🔗'
      editor.chain().focus().insertContent({
        type: 'text',
        text: displayText,
        marks: [{ type: 'link', attrs: { href } }],
      }).run()
    }
    editor.commands.focus()
  }

  const handleRemoveLink = () => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run()
  }

  const handleHeadingClick = (heading) => {
    // TipTap API: Scroll to the node at the specific position
    editor.chain().focus().setTextSelection(heading.pos).scrollIntoView().run()
  }

  return (
    <div className="rich-editor-wrap">
      {/* Toolbar */}
      <div className="rich-toolbar" style={{ position: 'relative' }}>
        {/* History */}
        <div className="flex gap-1">
          <ToolbarButton title="Undo" onClick={cmd(() => editor.chain().undo().run())}>
            <Undo size={13} />
          </ToolbarButton>
          <ToolbarButton title="Redo" onClick={cmd(() => editor.chain().redo().run())}>
            <Redo size={13} />
          </ToolbarButton>
        </div>

        <div className="rich-toolbar-sep" />

        {/* Text formatting */}
        <div className="flex gap-1">
          <ToolbarButton title="Bold" active={editor.isActive('bold')} onClick={cmd(() => editor.chain().toggleBold().run())}>
            <Bold size={13} />
          </ToolbarButton>
          <ToolbarButton title="Italic" active={editor.isActive('italic')} onClick={cmd(() => editor.chain().toggleItalic().run())}>
            <Italic size={13} />
          </ToolbarButton>
          <ToolbarButton title="Underline" active={editor.isActive('underline')} onClick={cmd(() => editor.chain().toggleUnderline().run())}>
            <UnderlineIcon size={13} />
          </ToolbarButton>
          <ToolbarButton title="Strikethrough" active={editor.isActive('strike')} onClick={cmd(() => editor.chain().toggleStrike().run())}>
            <Strikethrough size={13} />
          </ToolbarButton>
        </div>

        <div className="rich-toolbar-sep" />

        {/* Headings */}
        <div className="flex gap-1">
          <ToolbarButton title="Heading 1" active={editor.isActive('heading', { level: 1 })} onClick={cmd(() => editor.chain().toggleHeading({ level: 1 }).run())}>
            <Heading1 size={13} />
          </ToolbarButton>
          <ToolbarButton title="Heading 2" active={editor.isActive('heading', { level: 2 })} onClick={cmd(() => editor.chain().toggleHeading({ level: 2 }).run())}>
            <Heading2 size={13} />
          </ToolbarButton>
          <ToolbarButton title="Heading 3" active={editor.isActive('heading', { level: 3 })} onClick={cmd(() => editor.chain().toggleHeading({ level: 3 }).run())}>
            <Heading3 size={13} />
          </ToolbarButton>
        </div>

        <div className="rich-toolbar-sep" />

        {/* Lists */}
        <div className="flex gap-1">
          <ToolbarButton title="Bullet list" active={editor.isActive('bulletList')} onClick={cmd(() => editor.chain().toggleBulletList().run())}>
            <List size={13} />
          </ToolbarButton>
          <ToolbarButton title="Numbered list" active={editor.isActive('orderedList')} onClick={cmd(() => editor.chain().toggleOrderedList().run())}>
            <ListOrdered size={13} />
          </ToolbarButton>
          <ToolbarButton title="Task list" active={editor.isActive('taskList')} onClick={cmd(() => editor.chain().toggleTaskList().run())}>
            <CheckSquare size={13} />
          </ToolbarButton>
        </div>

        <div className="rich-toolbar-sep" />

        {/* Extras */}
        <div className="flex gap-1">
          <ToolbarButton title="Blockquote" active={editor.isActive('blockquote')} onClick={cmd(() => editor.chain().toggleBlockquote().run())}>
            <Quote size={13} />
          </ToolbarButton>
          <ToolbarButton title="Inline code" active={editor.isActive('code')} onClick={cmd(() => editor.chain().toggleCode().run())}>
            <Code size={13} />
          </ToolbarButton>
          <ToolbarButton title="Divider" onClick={cmd(() => editor.chain().setHorizontalRule().run())}>
            <Minus size={13} />
          </ToolbarButton>
        </div>

        <div className="rich-toolbar-sep" />

        {/* ── Links ──────────────────────────────────────────────── */}
        <div className="flex gap-1" style={{ position: 'relative' }} id="link-popover-wrap">
          {/* Link text button — wraps selection or inserts linked text */}
          <div ref={linkBtnRef} style={{ position: 'relative' }}>
            <ToolbarButton
              title={isLinkActive ? 'Edit link' : 'Link selected text (or insert linked text)'}
              active={isLinkActive}
              onClick={(e) => {
                e.preventDefault()
                setLinkPopover(linkPopover === 'text' ? null : 'text')
              }}
            >
              <LinkIcon size={13} />
            </ToolbarButton>
            {linkPopover === 'text' && (
              <LinkPopover
                mode="text"
                onConfirm={handleLinkConfirm}
                onClose={() => setLinkPopover(null)}
              />
            )}
          </div>

          {/* Standalone link — inserts a 🔗 icon link */}
          <div ref={standaloneBtnRef} style={{ position: 'relative' }}>
            <ToolbarButton
              title="Insert standalone link (icon only)"
              onClick={(e) => {
                e.preventDefault()
                setLinkPopover(linkPopover === 'standalone' ? null : 'standalone')
              }}
            >
              <ExternalLink size={13} />
            </ToolbarButton>
            {linkPopover === 'standalone' && (
              <LinkPopover
                mode="standalone"
                onConfirm={handleLinkConfirm}
                onClose={() => setLinkPopover(null)}
              />
            )}
          </div>

          {/* Remove link — only shown when cursor is on a link */}
          {isLinkActive && (
            <ToolbarButton
              title="Remove link"
              onClick={(e) => { e.preventDefault(); handleRemoveLink() }}
              style={{ color: 'var(--danger)' }}
            >
              <Link2Off size={13} />
            </ToolbarButton>
          )}
        </div>

        {/* ── TOC toggle + Save indicator ──────────────────── */}
        <div className="rich-toolbar-sep" />
        <ToolbarButton
          title={tocOpen ? 'Hide contents' : 'Show contents index'}
          active={tocOpen}
          onClick={(e) => { e.preventDefault(); setTocOpen((v) => !v) }}
        >
          <LayoutList size={13} />
        </ToolbarButton>

        {/* Save indicator */}
        <div className="ml-auto">
          <span className={`save-indicator${saveState === 'saved' ? ' saved' : ''}`}>
            {saveState === 'saving' && 'Saving…'}
            {saveState === 'saved' && '✓ Saved'}
          </span>
        </div>
      </div>

      {/* Editor body — position:relative so TOC can overlay */}
      <div style={{ position: 'relative' }}>
        <EditorContent editor={editor} />
        {tocOpen && (
          <TableOfContents
            headings={headings}
            onItemClick={handleHeadingClick}
          />
        )}
      </div>
    </div>
  )
}
