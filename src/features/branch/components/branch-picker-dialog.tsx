'use client';

import { Check, MapPin } from 'lucide-react';
import { useState } from 'react';
import { useT } from '@/i18n/i18n-provider';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { BusinessUnit } from '@/features/site/types';

interface BranchPickerDialogProps {
  open: boolean;
  businessUnit: BusinessUnit;
  /** Branch to preselect; the server's default branch when null (S4). */
  initialBranchId: number | null;
  onConfirm: (branchId: number) => void;
  onCancel: () => void;
}

/** Branch choice for a business unit (S4): its open branches, one preselected. */
export function BranchPickerDialog({
  open,
  businessUnit,
  initialBranchId,
  onConfirm,
  onCancel,
}: BranchPickerDialogProps) {
  const t = useT();
  const branches = businessUnit.Branches;
  const firstId = branches.some((b) => b.BranchID === initialBranchId)
    ? initialBranchId
    : ((branches.find((b) => b.IsDefault) ?? branches[0])?.BranchID ?? null);
  const [selectedId, setSelectedId] = useState<number | null>(firstId);

  const description =
    branches.length === 1
      ? t('branch.pickTextOne', { name: businessUnit.BusinessUnitName })
      : t('branch.pickText', { name: businessUnit.BusinessUnitName, count: branches.length });

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={t('branch.pickTitle')}
      description={description}
      footer={
        <>
          <Button variant="outline" shape="pill" onClick={onCancel}>
            {t('common.cancel')}
          </Button>
          <Button
            shape="pill"
            className="min-w-32"
            disabled={selectedId === null}
            onClick={() => selectedId !== null && onConfirm(selectedId)}
          >
            {t('branch.confirm')}
          </Button>
        </>
      }
    >
      <div role="radiogroup" aria-label={t('branch.pickTitle')} className="grid grid-cols-1 gap-2.5">
        {branches.map((branch) => {
          const selected = branch.BranchID === selectedId;
          return (
            <button
              key={branch.BranchID}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setSelectedId(branch.BranchID)}
              onDoubleClick={() => onConfirm(branch.BranchID)}
              className={cn(
                'group flex w-full items-center gap-3.5 rounded-card border p-3.5 text-left transition-[background-color,border-color,box-shadow] duration-200',
                selected
                  ? 'border-primary bg-primary-soft shadow-glow'
                  : 'border-border bg-surface hover:border-primary/40 hover:bg-surface-muted/60',
              )}
            >
              <span
                className={cn(
                  'grid size-11 shrink-0 place-items-center rounded-control transition-colors',
                  selected ? 'bg-primary text-primary-foreground' : 'bg-surface-muted text-muted-foreground',
                )}
              >
                <MapPin className="size-[1.125rem]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{branch.BranchName}</span>
                {branch.BranchAddress && (
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">{branch.BranchAddress}</span>
                )}
              </span>
              {/* radio indicator */}
              <span
                aria-hidden
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-pill border-2 transition-colors',
                  selected ? 'border-primary bg-primary text-primary-foreground' : 'border-border',
                )}
              >
                {selected && <Check className="size-3.5" strokeWidth={3} />}
              </span>
            </button>
          );
        })}
      </div>
    </Dialog>
  );
}
