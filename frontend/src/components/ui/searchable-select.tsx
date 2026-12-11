'use client';

import * as React from 'react';
import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronsUpDown, Search } from 'lucide-react';
import { Button } from './button';
import { Input } from './input';
import { cn } from '@/lib/utils';

interface SearchableSelectProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  emptyMessage?: string;
}

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder,
  searchPlaceholder = "Search...",
  disabled = false,
  emptyMessage = "No results found."
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const [mounted, setMounted] = useState(false);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Only render portal on client side
  useEffect(() => {
    setMounted(true);
  }, []);

  // Calculate and update dropdown position based on trigger's position on screen
  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const dropdownHeight = 300; // approximate max height

    // Open upwards if not enough space below
    if (spaceBelow < dropdownHeight && rect.top > dropdownHeight) {
      setDropdownStyle({
        position: 'fixed',
        left: rect.left,
        bottom: window.innerHeight - rect.top,
        width: rect.width,
        zIndex: 9999,
      });
    } else {
      setDropdownStyle({
        position: 'fixed',
        left: rect.left,
        top: rect.bottom + 4,
        width: rect.width,
        zIndex: 9999,
      });
    }
  }, []);

  // Open dropdown and compute position
  const handleToggle = () => {
    if (disabled) return;
    if (!open) {
      updatePosition();
    }
    setOpen(prev => !prev);
  };

  // Recompute position on scroll/resize while open
  useEffect(() => {
    if (!open) return;
    const handleScroll = () => {
      updatePosition();
    };
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleScroll);
    };
  }, [open, updatePosition]);

  // Close dropdown on click outside of both trigger and dropdown
  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      const clickedInsideTrigger = triggerRef.current?.contains(target);
      const clickedInsideDropdown = dropdownRef.current?.contains(target);
      if (!clickedInsideTrigger && !clickedInsideDropdown) {
        setOpen(false);
        setSearch('');
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  // Filter options based on search query
  const filteredOptions = options.filter(option => {
    const displayLabel = option === 'Other' ? 'Other (Type Custom City)' : option;
    return displayLabel.toLowerCase().includes(search.toLowerCase());
  });

  const getDisplayValue = () => {
    if (!value) return placeholder;
    if (value === 'Other') return 'Other (Type Custom City)';
    return value;
  };

  const dropdownContent = (
    <div
      ref={dropdownRef}
      style={dropdownStyle}
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] p-2 shadow-xl shadow-slate-300/30 dark:shadow-none animate-in fade-in slide-in-from-top-1 duration-150"
    >
      {/* Search input */}
      <div className="relative flex items-center mb-2 px-1">
        <Search className="absolute left-3 h-4 w-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
        <Input
          autoFocus
          type="text"
          placeholder={searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-9 w-full rounded-xl border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 focus:border-emerald-500 focus:ring-emerald-200 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
        />
      </div>

      {/* Options list */}
      <div className="max-h-[220px] overflow-y-auto pr-1 space-y-0.5">
        {filteredOptions.length === 0 ? (
          <div className="py-6 text-center text-sm text-slate-400 dark:text-slate-500 font-medium">
            {emptyMessage}
          </div>
        ) : (
          filteredOptions.map((option) => (
            <button
              key={option}
              type="button"
              onMouseDown={(e) => {
                // Use onMouseDown to fire before the blur event closes the dropdown
                e.preventDefault();
                onChange(option);
                setOpen(false);
                setSearch('');
              }}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2 text-sm text-left rounded-xl transition-colors duration-75 cursor-pointer",
                value === option
                  ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 font-semibold"
                  : "text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white"
              )}
            >
              <span className="truncate">
                {option === 'Other' ? 'Other (Type Custom City)' : option}
              </span>
              {value === option && (
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 ml-2" />
              )}
            </button>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="relative w-full">
      <Button
        ref={triggerRef}
        type="button"
        variant="outline"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={handleToggle}
        className={cn(
          "w-full justify-between rounded-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-left font-normal h-10 px-3 text-slate-700 dark:text-slate-200 transition-colors",
          open && "border-emerald-500 ring-2 ring-emerald-200 dark:ring-emerald-900",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <span className={cn("truncate", !value && "text-slate-400 dark:text-slate-500")}>
          {getDisplayValue()}
        </span>
        <ChevronsUpDown className={cn("ml-2 h-4 w-4 shrink-0 transition-transform duration-200", open && "rotate-180 text-emerald-600 dark:text-emerald-400", !open && "opacity-50")} />
      </Button>

      {/* Portal: render dropdown directly into body to escape all parent overflow clipping */}
      {mounted && open && createPortal(dropdownContent, document.body)}
    </div>
  );
}
