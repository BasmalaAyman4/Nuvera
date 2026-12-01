'use client';
import { Button } from '@/components/ui/button';

import { useId, useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronUp, Search, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type Option = { value: string; label: string; [key: string]: unknown };

export interface SearchableSelectProps {
  label?: string;
  required?: boolean;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  disabled?: boolean;
  className?: string;
  error?: string;
}

export function SearchableSelect({
  label,
  required = false,
  placeholder = 'Select...',
  value,
  onChange,
  options,
  disabled = false,
  className,
  error,
}: SearchableSelectProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  // Handle Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  const selectedOption = options.find((o) => o.value === value);

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className={cn('relative space-y-1.5', className)} ref={containerRef}>
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-foreground"
        >
          {label}{' '}
          {required && <span className="text-primary font-bold">*</span>}
        </label>
      )}

      {/* Trigger button */}
      <Button
        variant="unstyled"
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            setOpen((prev) => !prev);
            setSearch('');
          }
        }}
        className={cn(
          'w-full flex items-center justify-between rounded-xl border bg-white px-3.5 py-2.5 text-sm transition-all text-left',
          open
            ? 'border-primary ring-2 ring-primary/20'
            : 'border-border hover:border-primary/50',
          disabled &&
            'bg-muted text-muted-foreground cursor-not-allowed border-border',
          error && 'border-rose-400 ring-1 ring-rose-200',
        )}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span
          className={cn(
            'truncate',
            selectedOption
              ? 'text-foreground font-medium'
              : 'text-muted-foreground',
          )}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <div className="flex items-center gap-1.5 text-muted-foreground ml-2 shrink-0">
          {value && !disabled && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              className="p-0.5 rounded hover:bg-muted hover:text-foreground transition-colors"
              title="Clear selection"
            >
              <X size={14} />
            </span>
          )}
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </Button>

      {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}

      {/* Dropdown Menu with Search Inside */}
      {open && (
        <div className="absolute z-50 mt-1.5 w-full rounded-2xl border border-border bg-white p-2 shadow-xl animate-in fade-in-50 zoom-in-95">
          {/* Search box inside the menu */}
          <div className="relative mb-2">
            <div className="flex items-center rounded-xl bg-muted px-3 py-2 text-muted-foreground focus-within:bg-muted/80 focus-within:ring-1 focus-within:ring-primary/40">
              <Search
                size={15}
                className="mr-2 text-muted-foreground shrink-0"
              />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden"
              />
              {search && (
                <Button
                  variant="unstyled"
                  type="button"
                  onClick={() => setSearch('')}
                  className="text-muted-foreground hover:text-foreground p-0.5"
                >
                  <X size={13} />
                </Button>
              )}
            </div>
          </div>

          {/* Options list */}
          <div
            className="max-h-56 overflow-y-auto space-y-0.5 pr-0.5 scrollbar-thin"
            role="listbox"
          >
            {filtered.length === 0 ? (
              <p className="py-4 text-center text-xs text-muted-foreground">
                No matching options found.
              </p>
            ) : (
              filtered.map((option) => {
                const isSelected = option.value === value;
                return (
                  <Button
                    variant="unstyled"
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                    role="option"
                    aria-selected={isSelected}
                    className={cn(
                      'w-full flex items-center justify-between rounded-xl px-3 py-2 text-sm text-left transition-colors',
                      isSelected
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-foreground hover:bg-muted/70',
                    )}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected && (
                      <Check size={16} className="text-primary shrink-0 ml-2" />
                    )}
                  </Button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export interface MultiSelectProps {
  label?: string;
  required?: boolean;
  placeholder?: string;
  values: string[];
  onChange: (values: string[]) => void;
  options: Option[];
  disabled?: boolean;
  className?: string;
  error?: string;
}

export function MultiSelect({
  label,
  required = false,
  placeholder = 'Select...',
  values = [],
  onChange,
  options,
  disabled = false,
  className,
  error,
}: MultiSelectProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  // Handle Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase()),
  );

  const selectedLabels = options
    .filter((o) => values.includes(o.value))
    .map((o) => o.label);

  const toggleOption = (val: string) => {
    if (values.includes(val)) {
      onChange(values.filter((v) => v !== val));
    } else {
      onChange([...values, val]);
    }
  };

  return (
    <div className={cn('relative space-y-1.5', className)} ref={containerRef}>
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-foreground"
        >
          {label}{' '}
          {required && <span className="text-primary font-bold">*</span>}
        </label>
      )}

      {/* Trigger button */}
      <Button
        variant="unstyled"
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            setOpen((prev) => !prev);
            setSearch('');
          }
        }}
        className={cn(
          'w-full min-h-[42px] flex items-center justify-between rounded-xl border bg-white px-3.5 py-2 text-sm transition-all text-left',
          open
            ? 'border-primary ring-2 ring-primary/20'
            : 'border-border hover:border-primary/50',
          disabled &&
            'bg-muted text-muted-foreground cursor-not-allowed border-border',
          error && 'border-rose-400 ring-1 ring-rose-200',
        )}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <div className="flex flex-wrap gap-1.5 items-center flex-1 pr-2">
          {selectedLabels.length === 0 ? (
            <span className="text-muted-foreground">{placeholder}</span>
          ) : (
            selectedLabels.slice(0, 3).map((itemLabel, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 bg-primary/10 text-primary border border-primary/20 rounded-lg px-2 py-0.5 text-xs font-medium"
              >
                {itemLabel}
              </span>
            ))
          )}
          {selectedLabels.length > 3 && (
            <span className="text-xs font-medium text-muted-foreground bg-muted rounded-lg px-2 py-0.5">
              +{selectedLabels.length - 3} more
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground ml-2 shrink-0">
          {values.length > 0 && !disabled && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onChange([]);
              }}
              className="p-0.5 rounded hover:bg-muted hover:text-foreground transition-colors"
              title="Clear all"
            >
              <X size={14} />
            </span>
          )}
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </Button>

      {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}

      {/* Dropdown Menu with Search Inside matching Image 3 */}
      {open && (
        <div className="absolute z-50 mt-1.5 w-full rounded-2xl border border-border bg-white p-2.5 shadow-xl animate-in fade-in-50 zoom-in-95">
          {/* Search box inside the dropdown menu (matching Image 3) */}
          <div className="relative mb-2">
            <div className="flex items-center rounded-xl bg-muted px-3 py-2 text-muted-foreground focus-within:bg-muted/80 focus-within:ring-1 focus-within:ring-primary/40">
              <Search
                size={15}
                className="mr-2 text-muted-foreground shrink-0"
              />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden"
              />
              {search && (
                <Button
                  variant="unstyled"
                  type="button"
                  onClick={() => setSearch('')}
                  className="text-muted-foreground hover:text-foreground p-0.5"
                >
                  <X size={13} />
                </Button>
              )}
            </div>
          </div>

          {/* Checkboxes list matching Image 3 */}
          <div
            className="max-h-56 overflow-y-auto space-y-1 pr-1 scrollbar-thin"
            role="listbox"
          >
            {filtered.length === 0 ? (
              <p className="py-4 text-center text-xs text-muted-foreground">
                No matching options found.
              </p>
            ) : (
              filtered.map((option) => {
                const isChecked = values.includes(option.value);
                return (
                  <label
                    key={option.value}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm cursor-pointer select-none transition-colors',
                      isChecked
                        ? 'bg-primary/10 text-foreground font-medium'
                        : 'text-foreground hover:bg-muted/70',
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleOption(option.value)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary accent-primary cursor-pointer"
                    />
                    <span className="truncate flex-1">{option.label}</span>
                  </label>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
