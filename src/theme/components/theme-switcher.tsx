'use client';

import { Check, Monitor, Moon, Palette, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { presetSwatch } from '../build-theme-css';
import { themePresets } from '../presets';
import { useThemeStore } from '../theme-store';
import type { ColorModePreference } from '../tokens';

const modes: { value: ColorModePreference; icon: typeof Sun; label: 'theme.light' | 'theme.dark' | 'theme.system' }[] =
  [
    { value: 'light', icon: Sun, label: 'theme.light' },
    { value: 'dark', icon: Moon, label: 'theme.dark' },
    { value: 'system', icon: Monitor, label: 'theme.system' },
  ];

/** Header control to pick a colour theme and light / dark / system mode. */
export function ThemeSwitcher({ buttonClassName }: { buttonClassName?: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const { themeId, modePreference, mode, setTheme, setModePreference, syncSystemMode } = useThemeStore();

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', syncSystemMode);
    return () => media.removeEventListener('change', syncSystemMode);
  }, [syncSystemMode]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <Button
        variant="ghost"
        size="icon"
        className={buttonClassName}
        aria-label={t('theme.button')}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
      >
        <Palette />
      </Button>

      {open && (
        <div
          role="dialog"
          aria-label={t('theme.button')}
          className="absolute top-full right-0 z-50 mt-3 w-80 max-w-[calc(100vw-2rem)] animate-pop-in rounded-card bg-surface p-5 shadow-popover ring-1 ring-border/70"
        >
          <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {t('theme.colors')}
          </p>
          <div role="radiogroup" aria-label={t('theme.colors')} className="grid grid-cols-2 gap-2">
            {themePresets.map((preset) => {
              const swatch = presetSwatch(preset.id, mode);
              const selected = preset.id === themeId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setTheme(preset.id)}
                  className={cn(
                    'flex items-center gap-2 rounded-control border p-2.5 text-left text-xs font-semibold transition-colors',
                    selected
                      ? 'border-primary bg-primary-soft'
                      : 'border-border hover:border-primary/50 hover:bg-surface-muted',
                  )}
                >
                  <span className="flex shrink-0 -space-x-1.5" aria-hidden>
                    <span
                      className="size-5 rounded-pill border-2 border-surface"
                      style={{ background: swatch.primary }}
                    />
                    <span
                      className="size-5 rounded-pill border-2 border-surface"
                      style={{ background: swatch.accent }}
                    />
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">{preset.label}</span>
                  {selected && <Check className="size-3.5 shrink-0 text-primary" />}
                </button>
              );
            })}
          </div>

          <p className="mt-4 mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {t('theme.mode')}
          </p>
          <div
            role="radiogroup"
            aria-label={t('theme.mode')}
            className="grid grid-cols-3 gap-1 rounded-control bg-surface-muted p-1"
          >
            {modes.map(({ value, icon: Icon, label }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={modePreference === value}
                onClick={() => setModePreference(value)}
                className={cn(
                  'flex items-center justify-center gap-1.5 rounded-[calc(var(--radius-control)-2px)] py-1.5 text-xs font-medium transition-colors',
                  modePreference === value
                    ? 'bg-surface text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="size-3.5" />
                {t(label)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
