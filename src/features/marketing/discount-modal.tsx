'use client';

import { useState, useTransition } from 'react';
import { Calendar, Trash2, Plus, ChevronDown, X } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MultiSelect, type Option } from '@/components/forms/searchable-select';
import { saveDiscountsAction } from './actions';
import type { DiscountType, DiscountItem, DiscountRow } from './types';
import { cn } from '@/lib/utils';

interface DiscountModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialRow?: DiscountRow | null;
  brands: Option[];
  products: Option[];
  productTypes: Option[];
  onSuccess: () => void;
}

function toInputDate(isoStr?: string) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

interface DiscountFormProps {
  initialRow?: DiscountRow | null;
  brands: Option[];
  products: Option[];
  productTypes: Option[];
  onCancel: () => void;
  onSuccess: () => void;
}

function DiscountForm({
  initialRow,
  brands,
  products,
  productTypes,
  onCancel,
  onSuccess,
}: DiscountFormProps) {
  const [discountType, setDiscountType] = useState<DiscountType>(
    initialRow?.target_type ?? 'brand',
  );
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);
  const [startDate, setStartDate] = useState(() =>
    initialRow
      ? toInputDate(initialRow.starts_at)
      : new Date().toISOString().slice(0, 10),
  );
  const [endDate, setEndDate] = useState(() =>
    initialRow
      ? toInputDate(initialRow.ends_at)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .slice(0, 10),
  );
  const [isActive] = useState(initialRow?.is_active ?? true);
  const [defaultPercent, setDefaultPercent] = useState<number | string>(
    initialRow?.percent ?? 5,
  );
  const [selectedTargetIds, setSelectedTargetIds] = useState<string[]>([]);
  const [items, setItems] = useState<DiscountItem[]>(
    initialRow
      ? [
          {
            id: initialRow.id,
            target_id:
              initialRow.brand_id ||
              initialRow.product_id ||
              initialRow.product_type_id ||
              '',
            target_name: initialRow.target_name,
            percent: initialRow.percent,
            is_new: false,
          },
        ]
      : [],
  );
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  const targetOptions: Option[] =
    discountType === 'brand'
      ? brands
      : discountType === 'product'
        ? products
        : productTypes;

  const targetLabel =
    discountType === 'brand'
      ? 'Brand'
      : discountType === 'product'
        ? 'Product'
        : 'Product Type';

  const targetPlaceholder =
    discountType === 'brand'
      ? 'Choose brand...'
      : discountType === 'product'
        ? 'Choose product...'
        : 'Choose product type...';

  const handleTypeChange = (newType: DiscountType) => {
    if (newType !== discountType) {
      setDiscountType(newType);
      setSelectedTargetIds([]);
      if (!initialRow) {
        setItems([]);
      }
    }
    setTypeDropdownOpen(false);
  };

  const handleAddItems = () => {
    if (selectedTargetIds.length === 0) {
      setError(
        `Please select at least one ${targetLabel.toLowerCase()} to add.`,
      );
      return;
    }

    const pct = Number(defaultPercent);
    if (isNaN(pct) || pct <= 0 || pct > 100) {
      setError(
        'Please enter a valid discount percentage between 0.01% and 100%.',
      );
      return;
    }

    setError('');
    const newItems: DiscountItem[] = [...items];
    const existingIds = new Set(newItems.map((i) => i.target_id));

    for (const id of selectedTargetIds) {
      if (!existingIds.has(id)) {
        const opt = targetOptions.find((o) => o.value === id);
        const name = opt ? opt.label : 'Item';
        newItems.push({
          target_id: id,
          target_name: name,
          percent: pct,
          is_new: true,
        });
      }
    }

    setItems(newItems);
    setSelectedTargetIds([]);
  };

  const handleUpdateItemPercent = (index: number, val: string) => {
    const num = Number(val);
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, percent: isNaN(num) ? 0 : num } : item,
      ),
    );
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate) {
      setError('Start date is required.');
      return;
    }
    if (!endDate) {
      setError('End date is required.');
      return;
    }
    if (new Date(endDate) <= new Date(startDate)) {
      setError('End date must be after start date.');
      return;
    }
    if (items.length === 0) {
      setError('Please add at least one item to discount.');
      return;
    }
    for (const itm of items) {
      if (itm.percent <= 0 || itm.percent > 100) {
        setError(
          `Discount for "${itm.target_name}" must be between 0.01% and 100%.`,
        );
        return;
      }
    }

    setError('');
    startTransition(async () => {
      const res = await saveDiscountsAction({
        type: discountType,
        starts_at: startDate,
        ends_at: endDate,
        is_active: isActive,
        items: items.map((i) => ({
          id: i.id,
          target_id: i.target_id,
          target_name: i.target_name,
          percent: i.percent,
        })),
      });

      if (res.error) {
        setError(res.error);
      } else {
        onSuccess();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pt-1">
      {/* GENERAL DETAILS SECTION */}
      <section aria-labelledby="general-details-heading" className="space-y-4">
        <h3
          id="general-details-heading"
          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          General Details
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Discount Type Dropdown */}
          <div className="relative space-y-1.5">
            <span className="block text-sm font-medium text-foreground">
              Discount Type <span className="text-primary font-bold">*</span>
            </span>

            <div className="relative">
              <Button
                variant="unstyled"
                type="button"
                onClick={() => setTypeDropdownOpen((prev) => !prev)}
                className="w-full flex items-center justify-between rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm transition-all text-left hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-hidden"
              >
                <span className="font-medium text-foreground">
                  {discountType === 'brand'
                    ? 'Brand'
                    : discountType === 'product'
                      ? 'Product'
                      : 'Product Type'}
                </span>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTypeChange('brand');
                    }}
                    className="p-0.5 rounded hover:bg-muted hover:text-foreground transition-colors"
                    title="Reset type"
                  >
                    <X size={14} />
                  </span>
                  <ChevronDown size={16} />
                </div>
              </Button>

              {typeDropdownOpen && (
                <div className="absolute z-50 mt-1.5 w-full rounded-2xl border border-border bg-white p-1.5 shadow-xl animate-in fade-in-50 zoom-in-95">
                  <Button
                    variant="unstyled"
                    type="button"
                    onClick={() => handleTypeChange('brand')}
                    className={cn(
                      'w-full flex items-center px-3 py-2 text-sm rounded-xl text-left transition-colors',
                      discountType === 'brand'
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-foreground hover:bg-muted',
                    )}
                  >
                    Brand
                  </Button>
                  <Button
                    variant="unstyled"
                    type="button"
                    onClick={() => handleTypeChange('product')}
                    className={cn(
                      'w-full flex items-center px-3 py-2 text-sm rounded-xl text-left transition-colors',
                      discountType === 'product'
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-foreground hover:bg-muted',
                    )}
                  >
                    Product
                  </Button>
                  <Button
                    variant="unstyled"
                    type="button"
                    onClick={() => handleTypeChange('product_type')}
                    className={cn(
                      'w-full flex items-center px-3 py-2 text-sm rounded-xl text-left transition-colors',
                      discountType === 'product_type'
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-foreground hover:bg-muted',
                    )}
                  >
                    Product Type
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Start Date */}
          <div className="space-y-1.5">
            <label
              htmlFor="discount-start-date"
              className="block text-sm font-medium text-foreground"
            >
              Start Date <span className="text-primary font-bold">*</span>
            </label>
            <div className="relative">
              <Calendar
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
              />
              <Input
                id="discount-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="pl-10"
              />
            </div>
          </div>

          {/* End Date */}
          <div className="space-y-1.5">
            <label
              htmlFor="discount-end-date"
              className="block text-sm font-medium text-foreground"
            >
              End Date <span className="text-primary font-bold">*</span>
            </label>
            <div className="relative">
              <Calendar
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
              />
              <Input
                id="discount-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="pl-10"
              />
            </div>
          </div>
        </div>
      </section>

      <hr className="border-border" />

      {/* DISCOUNT ITEMS SECTION */}
      <section aria-labelledby="discount-items-heading" className="space-y-3">
        <h3
          id="discount-items-heading"
          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Discount Items
        </h3>

        <div className="rounded-2xl border border-border bg-muted/40 p-4 sm:p-5 space-y-4">
          {/* Top row: Discount %, Target MultiSelect, + Add button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
            {/* Discount % */}
            <div className="w-full sm:w-28 space-y-1.5 shrink-0">
              <label
                htmlFor="default-percent-input"
                className="block text-xs font-semibold text-foreground"
              >
                Discount %
              </label>
              <Input
                id="default-percent-input"
                type="number"
                min="0.01"
                max="100"
                step="0.01"
                value={defaultPercent}
                onChange={(e) => setDefaultPercent(e.target.value)}
                placeholder="5"
                className="text-center sm:text-left font-medium"
              />
            </div>

            {/* Target MultiSelect */}
            <div className="flex-1 space-y-1.5 min-w-0">
              <MultiSelect
                label={targetLabel}
                placeholder={targetPlaceholder}
                options={targetOptions}
                values={selectedTargetIds}
                onChange={(vals) => setSelectedTargetIds(vals)}
              />
            </div>

            {/* + Add button */}
            <Button
              variant="default"
              type="button"
              onClick={handleAddItems}
              className="h-[42px] px-5 rounded-xl shadow-xs shrink-0 cursor-pointer active:scale-[0.98]"
            >
              <Plus size={16} strokeWidth={2.5} />
              <span>Add</span>
            </Button>
          </div>

          {/* Table of items */}
          <div className="overflow-hidden rounded-xl border border-border bg-white shadow-xs">
            <div className="grid grid-cols-12 bg-muted/60 px-4 py-2.5 text-xs font-semibold text-muted-foreground border-b border-border">
              <div className="col-span-6 sm:col-span-7">Item</div>
              <div className="col-span-3 text-center">Discount %</div>
              <div className="col-span-3 sm:col-span-2 text-right">
                Status / Action
              </div>
            </div>

            {items.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                No items added yet. Select {targetLabel.toLowerCase()}s above
                and click{' '}
                <span className="font-semibold text-foreground">+ Add</span>.
              </div>
            ) : (
              <div className="divide-y divide-border/60">
                {items.map((item, index) => (
                  <div
                    key={item.target_id || index}
                    className="grid grid-cols-12 items-center px-4 py-3 text-sm transition-colors hover:bg-muted/30"
                  >
                    {/* Item column */}
                    <div className="col-span-6 sm:col-span-7 flex items-center gap-2 min-w-0 pr-2">
                      {item.is_new !== false && (
                        <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary border border-primary/20">
                          New
                        </span>
                      )}
                      <span className="truncate font-medium text-foreground">
                        {item.target_name}
                      </span>
                    </div>

                    {/* Discount % input */}
                    <div className="col-span-3 flex justify-center">
                      <Input
                        type="number"
                        min="0.01"
                        max="100"
                        step="0.01"
                        value={item.percent}
                        onChange={(e) =>
                          handleUpdateItemPercent(index, e.target.value)
                        }
                        className="w-20 text-center py-1 font-medium"
                      />
                    </div>

                    {/* Action column */}
                    <div className="col-span-3 sm:col-span-2 flex justify-end">
                      <Button
                        variant="ghost"
                        type="button"
                        onClick={() => handleRemoveItem(index)}
                        className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-rose-600 transition-colors"
                        title="Remove item"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {error && (
        <p role="alert" className="text-sm font-medium text-rose-600">
          {error}
        </p>
      )}

      {/* FOOTER BUTTONS */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          variant="outline"
          type="button"
          disabled={isPending}
          onClick={onCancel}
          className="rounded-xl px-5 py-2.5 text-sm font-medium"
        >
          Cancel
        </Button>

        <Button
          variant="default"
          type="submit"
          disabled={isPending}
          className="rounded-xl px-6 py-2.5 text-sm font-medium shadow-xs disabled:opacity-50 cursor-pointer active:scale-[0.98]"
        >
          {isPending ? 'Saving...' : initialRow ? 'Save' : 'Add'}
        </Button>
      </div>
    </form>
  );
}

export function DiscountModal({
  open,
  onOpenChange,
  initialRow,
  brands,
  products,
  productTypes,
  onSuccess,
}: DiscountModalProps) {
  return (
    <Modal
      open={open}
      onOpenChange={(val) => onOpenChange(val)}
      title={initialRow ? 'Edit Discount' : 'Create Discount'}
      description="Set date windows and percentage discounts for brands, products, or product types."
      size="3xl"
    >
      {open && (
        <DiscountForm
          key={initialRow?.id ?? 'create'}
          initialRow={initialRow}
          brands={brands}
          products={products}
          productTypes={productTypes}
          onCancel={() => onOpenChange(false)}
          onSuccess={() => {
            onSuccess();
            onOpenChange(false);
          }}
        />
      )}
    </Modal>
  );
}
