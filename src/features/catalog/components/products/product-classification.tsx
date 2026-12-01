'use client';
import { FormField } from '@/components/forms/form-field';
import { Input } from '@/components/ui/input';
import {
  SearchableSelect,
  MultiSelect,
} from '@/components/forms/searchable-select';
import { ChoiceGroup } from '@/components/forms/choice-group';
import {
  referenceOptions,
  type CatalogReferences,
  type ProductDraftValues,
} from '../../draft';
import { changeType, changeSuitability } from '../../schema';
export function ProductClassification({
  value,
  onChange,
  refs,
}: {
  value: ProductDraftValues;
  onChange: (value: ProductDraftValues) => void;
  refs: CatalogReferences;
}) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {(['en', 'ar'] as const).map((locale) => (
          <FormField
            key={locale}
            label={`Product name (${locale === 'en' ? 'English' : 'Arabic'})`}
            required
          >
            {(props) => (
              <Input
                {...props}
                required
                maxLength={200}
                lang={locale}
                dir={locale === 'ar' ? 'rtl' : 'ltr'}
                value={value[`name_${locale}`]}
                onChange={(e) =>
                  onChange({ ...value, [`name_${locale}`]: e.target.value })
                }
              />
            )}
          </FormField>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <SearchableSelect
          label="Brand"
          required
          value={value.brandId}
          onChange={(brandId) => onChange({ ...value, brandId })}
          options={referenceOptions(refs.brands)}
        />
        <SearchableSelect
          label="Product type"
          required
          value={value.productTypeId}
          onChange={(id) => onChange({ ...value, ...changeType(value, id) })}
          options={referenceOptions(refs.types)}
        />
        <SearchableSelect
          label="Type details"
          required
          disabled={!value.productTypeId}
          value={value.detailId}
          onChange={(detailId) => onChange({ ...value, detailId })}
          options={referenceOptions(
            refs.details.filter(
              (d) => d.product_type_id === value.productTypeId,
            ),
          )}
        />
      </div>
      <ChoiceGroup
        label="Suitable for"
        value={value.suitability}
        onChange={(mode) =>
          onChange({ ...value, ...changeSuitability(value, mode) })
        }
        options={[
          { value: 'none', label: 'None' },
          { value: 'hair', label: 'Hair types' },
          { value: 'skin', label: 'Skin types' },
        ]}
      />
      {value.suitability === 'hair' && (
        <MultiSelect
          label="Hair types"
          options={referenceOptions(refs.hair)}
          values={value.hairIds}
          onChange={(hairIds) => onChange({ ...value, hairIds })}
        />
      )}{' '}
      {value.suitability === 'skin' && (
        <MultiSelect
          label="Skin types"
          options={referenceOptions(refs.skin)}
          values={value.skinIds}
          onChange={(skinIds) => onChange({ ...value, skinIds })}
        />
      )}
    </div>
  );
}
