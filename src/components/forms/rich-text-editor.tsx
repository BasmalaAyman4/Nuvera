'use client';
import { Button } from '@/components/ui/button';

import { useState, useRef, useEffect } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Outdent,
  Indent,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  RotateCcw,
  RotateCw,
  Eraser,
  Paintbrush,
  Minus,
  Table as TableIcon,
  Link2,
  Maximize2,
  Minimize2,
  ChevronDown,
} from 'lucide-react';
import DOMPurify from 'dompurify';
import { cn } from '@/lib/utils';

export interface RichTextEditorProps {
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  dir?: 'ltr' | 'rtl';
  className?: string;
  contentClassName?: string;
}

export function RichTextEditor({
  label,
  required = false,
  value,
  onChange,
  placeholder = 'Write something...',
  dir = 'ltr',
  className,
  contentClassName,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeFormats, setActiveFormats] = useState<Record<string, boolean>>(
    {},
  );
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showHeadingMenu, setShowHeadingMenu] = useState(false);

  // Sync value to editor content if external value changed
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      if (value === '' && editorRef.current.innerHTML === '<br>') return;
      editorRef.current.innerHTML = DOMPurify.sanitize(value || '', {
        USE_PROFILES: { html: true },
      });
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      const html = DOMPurify.sanitize(editorRef.current.innerHTML, {
        USE_PROFILES: { html: true },
      });
      onChange(html === '<br>' ? '' : html);
      updateActiveFormats();
    }
  };

  const executeCommand = (
    command: string,
    arg: string | undefined = undefined,
  ) => {
    if (typeof document !== 'undefined') {
      editorRef.current?.focus();
      document.execCommand(command, false, arg);
      handleInput();
    }
  };

  const updateActiveFormats = () => {
    if (typeof document !== 'undefined') {
      setActiveFormats({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        strikeThrough: document.queryCommandState('strikeThrough'),
        insertUnorderedList: document.queryCommandState('insertUnorderedList'),
        insertOrderedList: document.queryCommandState('insertOrderedList'),
      });
    }
  };

  // Color palette matching brand tokens
  const colors = [
    { value: '#28352b', className: 'bg-foreground' }, // Deep organic green (foreground)
    { value: '#5b6f57', className: 'bg-primary' }, // Sage green (primary)
    { value: '#d4af37', className: 'bg-gold' }, // Gold
    { value: '#ffc9a7', className: 'bg-peach' }, // Peach
    { value: '#c26d75', className: 'bg-[#c26d75]' }, // Dark Blush
    { value: '#16a34a', className: 'bg-[#16a34a]' }, // Emerald
    { value: '#2563eb', className: 'bg-[#2563eb]' }, // Blue
    { value: '#657060', className: 'bg-muted-foreground' }, // Muted green
  ];

  return (
    <div
      className={cn(
        'space-y-1.5 transition-all',
        isFullscreen
          ? 'fixed inset-0 z-50 bg-white p-6 flex flex-col'
          : 'relative',
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-foreground">
          {label}{' '}
          {required && <span className="text-primary font-bold">*</span>}
        </label>
        {dir === 'rtl' && (
          <span className="text-[11px] font-medium text-muted-foreground bg-muted rounded px-1.5 py-0.5">
            Arabic (RTL)
          </span>
        )}
      </div>

      <div
        className={cn(
          'rounded-xl border border-border bg-white overflow-hidden transition-all focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20',
          isFullscreen && 'flex-1 flex flex-col shadow-2xl',
        )}
      >
        {/* Toolbar matching Image 2 */}
        <div className="border-b border-border bg-muted/40 px-2 py-1.5 text-muted-foreground flex flex-wrap items-center gap-0.5 select-none text-xs">
          {/* Format Group */}
          <Button
            variant="unstyled"
            type="button"
            title="Bold"
            onClick={() => executeCommand('bold')}
            className={cn(
              'p-1.5 rounded-lg hover:bg-muted transition-colors',
              activeFormats.bold && 'bg-primary/10 text-primary font-bold',
            )}
          >
            <Bold size={15} />
          </Button>
          <Button
            variant="unstyled"
            type="button"
            title="Italic"
            onClick={() => executeCommand('italic')}
            className={cn(
              'p-1.5 rounded-lg hover:bg-muted transition-colors',
              activeFormats.italic && 'bg-primary/10 text-primary',
            )}
          >
            <Italic size={15} />
          </Button>
          <Button
            variant="unstyled"
            type="button"
            title="Underline"
            onClick={() => executeCommand('underline')}
            className={cn(
              'p-1.5 rounded-lg hover:bg-muted transition-colors',
              activeFormats.underline && 'bg-primary/10 text-primary',
            )}
          >
            <Underline size={15} />
          </Button>
          <Button
            variant="unstyled"
            type="button"
            title="Strikethrough"
            onClick={() => executeCommand('strikeThrough')}
            className={cn(
              'p-1.5 rounded-lg hover:bg-muted transition-colors',
              activeFormats.strikeThrough && 'bg-primary/10 text-primary',
            )}
          >
            <Strikethrough size={15} />
          </Button>

          <span className="mx-1 h-4 w-px bg-border" />

          {/* Lists */}
          <Button
            variant="unstyled"
            type="button"
            title="Bullet list"
            onClick={() => executeCommand('insertUnorderedList')}
            className={cn(
              'p-1.5 rounded-lg hover:bg-muted transition-colors flex items-center gap-0.5',
              activeFormats.insertUnorderedList && 'bg-primary/10 text-primary',
            )}
          >
            <List size={15} />
            <ChevronDown size={11} className="text-muted-foreground" />
          </Button>
          <Button
            variant="unstyled"
            type="button"
            title="Numbered list"
            onClick={() => executeCommand('insertOrderedList')}
            className={cn(
              'p-1.5 rounded-lg hover:bg-muted transition-colors flex items-center gap-0.5',
              activeFormats.insertOrderedList && 'bg-primary/10 text-primary',
            )}
          >
            <ListOrdered size={15} />
            <ChevronDown size={11} className="text-muted-foreground" />
          </Button>

          <span className="mx-1 h-4 w-px bg-border" />

          {/* Indent / Outdent */}
          <Button
            variant="unstyled"
            type="button"
            title="Outdent"
            onClick={() => executeCommand('outdent')}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <Outdent size={15} />
          </Button>
          <Button
            variant="unstyled"
            type="button"
            title="Indent"
            onClick={() => executeCommand('indent')}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <Indent size={15} />
          </Button>

          <span className="mx-1 h-4 w-px bg-border" />

          {/* Text Color Dropdown */}
          <div className="relative">
            <Button
              variant="unstyled"
              type="button"
              title="Text Color"
              onClick={() => setShowColorPicker(!showColorPicker)}
              className="p-1.5 rounded-lg hover:bg-muted transition-colors flex items-center gap-0.5 font-bold"
            >
              <span className="text-foreground text-xs">A</span>
              <ChevronDown size={11} className="text-muted-foreground" />
            </Button>
            {showColorPicker && (
              <div className="absolute left-0 z-50 mt-1 flex gap-1 rounded-xl border border-border bg-white p-2 shadow-lg">
                {colors.map((c) => (
                  <Button
                    variant="unstyled"
                    key={c.value}
                    type="button"
                    onClick={() => {
                      executeCommand('foreColor', c.value);
                      setShowColorPicker(false);
                    }}
                    aria-label={`Text color ${c.value}`}
                    className={cn(
                      'h-5 w-5 rounded-md border border-border transition-transform hover:scale-110',
                      c.className,
                    )}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Paragraph / Headings Dropdown */}
          <div className="relative">
            <Button
              variant="unstyled"
              type="button"
              title="Heading style"
              onClick={() => setShowHeadingMenu(!showHeadingMenu)}
              className="p-1.5 rounded-lg hover:bg-muted transition-colors flex items-center gap-0.5 font-sans font-bold text-xs"
            >
              <span>¶</span>
              <ChevronDown size={11} className="text-muted-foreground" />
            </Button>
            {showHeadingMenu && (
              <div className="absolute left-0 z-50 mt-1 w-32 rounded-xl border border-border bg-white p-1.5 shadow-lg space-y-0.5">
                <Button
                  variant="unstyled"
                  type="button"
                  onClick={() => {
                    executeCommand('formatBlock', 'p');
                    setShowHeadingMenu(false);
                  }}
                  className="w-full text-left px-2 py-1 rounded text-xs hover:bg-muted"
                >
                  Paragraph
                </Button>
                <Button
                  variant="unstyled"
                  type="button"
                  onClick={() => {
                    executeCommand('formatBlock', 'h2');
                    setShowHeadingMenu(false);
                  }}
                  className="w-full text-left px-2 py-1 rounded text-sm font-bold hover:bg-muted"
                >
                  Heading 1
                </Button>
                <Button
                  variant="unstyled"
                  type="button"
                  onClick={() => {
                    executeCommand('formatBlock', 'h3');
                    setShowHeadingMenu(false);
                  }}
                  className="w-full text-left px-2 py-1 rounded text-xs font-semibold hover:bg-muted"
                >
                  Heading 2
                </Button>
              </div>
            )}
          </div>

          <span className="mx-1 h-4 w-px bg-border" />

          {/* Text Alignment */}
          <Button
            variant="unstyled"
            type="button"
            title="Align left"
            onClick={() => executeCommand('justifyLeft')}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <AlignLeft size={15} />
          </Button>
          <Button
            variant="unstyled"
            type="button"
            title="Align center"
            onClick={() => executeCommand('justifyCenter')}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <AlignCenter size={15} />
          </Button>
          <Button
            variant="unstyled"
            type="button"
            title="Align right"
            onClick={() => executeCommand('justifyRight')}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <AlignRight size={15} />
          </Button>
          <Button
            variant="unstyled"
            type="button"
            title="Justify"
            onClick={() => executeCommand('justifyFull')}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <AlignJustify size={15} />
          </Button>

          <span className="mx-1 h-4 w-px bg-border" />

          {/* Undo / Redo */}
          <Button
            variant="unstyled"
            type="button"
            title="Undo"
            onClick={() => executeCommand('undo')}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <RotateCcw size={15} />
          </Button>
          <Button
            variant="unstyled"
            type="button"
            title="Redo"
            onClick={() => executeCommand('redo')}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <RotateCw size={15} />
          </Button>

          {/* Eraser / Clear format */}
          <Button
            variant="unstyled"
            type="button"
            title="Clear formatting"
            onClick={() => executeCommand('removeFormat')}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <Eraser size={15} />
          </Button>

          {/* Highlight / Paint */}
          <Button
            variant="unstyled"
            type="button"
            title="Highlight text"
            onClick={() => executeCommand('hiliteColor', '#f6d7d9')}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <Paintbrush size={15} />
          </Button>

          {/* Horizontal line */}
          <Button
            variant="unstyled"
            type="button"
            title="Horizontal rule"
            onClick={() => executeCommand('insertHorizontalRule')}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <Minus size={15} />
          </Button>

          {/* Table */}
          <Button
            variant="unstyled"
            type="button"
            title="Insert table snippet"
            onClick={() => {
              const tableHtml =
                '<table class="w-full border-collapse border border-border my-2"><tbody><tr><th class="border border-border p-2 bg-muted/50">Header 1</th><th class="border border-border p-2 bg-muted/50">Header 2</th></tr><tr><td class="border border-border p-2">Item 1</td><td class="border border-border p-2">Item 2</td></tr></tbody></table><p></p>';
              executeCommand('insertHTML', tableHtml);
            }}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <TableIcon size={15} />
          </Button>

          <span className="mx-1 h-4 w-px bg-border" />

          {/* Link */}
          <Button
            variant="unstyled"
            type="button"
            title="Insert link"
            onClick={() => {
              const url = window.prompt('Enter link URL:');
              if (url) executeCommand('createLink', url);
            }}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <Link2 size={15} />
          </Button>

          {/* Fullscreen Toggle */}
          <Button
            variant="unstyled"
            type="button"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="ml-auto p-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </Button>
        </div>

        {/* Content Editable Area */}
        <div
          ref={editorRef}
          contentEditable
          dir={dir}
          onInput={handleInput}
          onKeyUp={updateActiveFormats}
          onMouseUp={updateActiveFormats}
          data-placeholder={placeholder}
          className={cn(
            'p-3.5 text-sm text-foreground focus:outline-hidden prose prose-sm max-w-none empty:before:text-muted-foreground empty:before:content-[attr(data-placeholder)] empty:before:pointer-events-none overflow-y-auto leading-relaxed',
            isFullscreen ? 'min-h-[70vh] flex-1' : 'min-h-[140px]',
            contentClassName,
          )}
        />
      </div>
    </div>
  );
}
