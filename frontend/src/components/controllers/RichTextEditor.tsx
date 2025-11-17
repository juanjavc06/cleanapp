"use client"

import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Bold, Italic, List, Undo, Redo } from "lucide-react"

export interface RichTextEditorProps {
  value?: string
  onChange?: (html: string) => void
  className?: string
}

export default function RichTextEditor({ value = "", onChange, className = "" }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value || "",
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      console.log(editor.getHTML())
      onChange?.(editor.getHTML())
    },
  })

  useEffect(() => {
    if (!editor) return
    if (value != null && value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false })
    }
  }, [value, editor])

  if (!editor) return null

  return (
    <div className={`border rounded-md overflow-hidden ${className}`}>
      <div className="flex items-center gap-1 p-1.5 border-b bg-muted/40">
        <div className="flex items-center gap-1 pr-1 border-r">
          <Button
            type="button"
            size="icon"
            variant={editor.isActive('bold') ? 'secondary' : 'ghost'}
            onClick={() => editor.chain().focus().toggleBold().run()}
            aria-pressed={editor.isActive('bold')}
            title="Negrita (Bold)"
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant={editor.isActive('italic') ? 'secondary' : 'ghost'}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            aria-pressed={editor.isActive('italic')}
            title="Cursiva (Italic)"
          >
            <Italic className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant={editor.isActive('bulletList') ? 'secondary' : 'ghost'}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            aria-pressed={editor.isActive('bulletList')}
            title="Lista con viñetas"
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center gap-1 pl-1">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            title="Deshacer"
          >
            <Undo className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            title="Rehacer"
          >
            <Redo className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="p-2">
        <EditorContent 
            
            editor={editor}
            className="prose prose-sm max-w-none min-h-40"
        />
      </div>
    </div>
  )
}
