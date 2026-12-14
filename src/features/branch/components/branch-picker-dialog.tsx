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
  /** Branch to preselect; the first branch when null (S4). */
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
    : (branches[0]?.BranchID ?? null);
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
          <Button variant="outline" onClick={onCancel}>
            {t('common.cancel')}
          </Button>
          <Button disabled={selectedId === null} onClick={() => selectedId !== null && onConfirm(selectedId)}>
            {t('branch.confirm')}
          </Button>
        </>
      }
    >
      <div role="radiogroup" aria-label={t('branch.pickTitle')} className="grid gap-2.5">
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
                'flex w-full items-center gap-3 rounded-card border-[1.5px] px-4 py-3 text-left transition-colors',
                selected ? 'border-primary bg-primary-soft' : 'border-border bg-surface hover:border-primary/60',
              )}
            >
              <span
                className={cn(
                  'grid size-9 shrink-0 place-items-center rounded-pill',
                  selected ? 'bg-primary text-primary-foreground' : 'bg-surface-muted text-muted-foreground',
                )}
              >
                <MapPin className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{branch.BranchName}</span>
                {branch.BranchAddress && (
                  <span className="block truncate text-xs text-muted-foreground">{branch.BranchAddress}</span>
                )}
              </span>
              {selected && <Check className="size-5 shrink-0 text-primary" />}
            </button>
          );
        })}
      </div>
    </Dialog>
  );
}
