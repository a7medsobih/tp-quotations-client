import { useState } from "react";
import { useWatch } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  FilePlus2,
  FileText,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { searchQuotationEntities } from "../services/quotationService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { useDebouncedValue } from "../hooks/useDebouncedValue";

export function Field({ label, error, hint, ...props }) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="flex items-center justify-between gap-2">
        <Label>{label}</Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </span>
      <Input {...props} />
      {error && <small className="text-destructive">{error}</small>}
    </label>
  );
}

export function SectionHeader({ icon: Icon, title, description, action }) {
  return (
    <CardHeader className="border-b bg-muted/20 px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {Icon && (
            <span className="mt-0.5 rounded-md bg-primary/10 p-2 text-primary">
              <Icon className="size-4" />
            </span>
          )}
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            {description && (
              <CardDescription className="mt-1">{description}</CardDescription>
            )}
          </div>
        </div>
        {action}
      </div>
    </CardHeader>
  );
}

export function SearchSelect(props) {
  const { resetKey, value, selectedLabel } = props;
  return (
    <SearchSelectInput
      key={`${resetKey}:${value || ""}:${selectedLabel || ""}`}
      {...props}
    />
  );
}

function SearchSelectInput({
  label,
  value,
  onChange,
  kind,
  placeholder,
  createLabel,
  selectedLabel = "",
  error,
  lang = "ar",
  errorLabel,
  inputRef,
}) {
  const [query, setQuery] = useState("");
  const [hasTyped, setHasTyped] = useState(false);
  const inputValue = hasTyped ? query : selectedLabel || query;
  const debouncedQuery = useDebouncedValue(inputValue);

  const {
    data = [],
    isFetching,
    isError,
  } = useQuery({
    queryKey: [kind, debouncedQuery],
    queryFn: async () => await searchQuotationEntities(kind, debouncedQuery),
    enabled: debouncedQuery.trim().length > 0,
    staleTime: 30_000,
  });

  const displayName = (item) =>
    kind === "customers"
      ? lang === "ar"
        ? item.companyNameAr || item.companyNameEn || item.contactName
        : item.companyNameEn || item.companyNameAr || item.contactName
      : lang === "ar"
        ? item.nameAr || item.nameEn
        : item.nameEn || item.nameAr;

  return (
    <label className="grid gap-1.5 text-sm">
      <Label>{label}</Label>
      <Combobox
        value={value || null}
        onValueChange={(id) => {
          if (id === "__create__") {
            onChange(null, inputValue);
            return;
          }
          const selected = data.find((item) => item._id === id);
          if (selected) {
            setQuery(displayName(selected));
            setHasTyped(false);
            onChange(selected);
          }
        }}
      >
        <ComboboxInput
          ref={inputRef}
          value={inputValue}
          onChange={(event) => {
            setHasTyped(true);
            setQuery(event.target.value);
          }}
          placeholder={placeholder}
          autoComplete="off"
          aria-invalid={Boolean(error)}
        />
        <ComboboxContent>
          <ComboboxEmpty>
            {isFetching ? (
              <span className="flex items-center gap-2">
                <Loader2 className="size-4 animate-spin" />
                ...
              </span>
            ) : isError ? (
              errorLabel
            ) : inputValue.trim() ? (
              <span className="flex items-center gap-2">
                <FilePlus2 className="size-4" />
                {createLabel}
              </span>
            ) : (
              placeholder
            )}
          </ComboboxEmpty>
          <ComboboxList>
            {data.slice(0, 10).map((item) => (
              <ComboboxItem key={item._id} value={item._id}>
                <span className="min-w-0 text-start">
                  <span className="block truncate">{displayName(item)}</span>
                  <small className="block truncate text-muted-foreground">
                    {kind === "customers"
                      ? item.contactName || item.phone
                      : item.manufacturer}
                  </small>
                </span>
              </ComboboxItem>
            ))}
            {inputValue.trim() &&
              !isFetching &&
              !isError &&
              data.length === 0 && (
                <ComboboxItem value="__create__">
                  <span className="flex items-center gap-2">
                    <Plus className="size-4" />
                    {createLabel}
                  </span>
                </ComboboxItem>
              )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {isError && (
        <small role="alert" className="text-destructive">
          {errorLabel}
        </small>
      )}
      {error && <small className="text-destructive">{error}</small>}
    </label>
  );
}

export function ItemCard({
  index,
  field,
  form,
  lang,
  t,
  currency,
  onSelect,
  onRemove,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
}) {
  const values =
    useWatch({ control: form.control, name: `items.${index}` }) || {};
  const register = form.register;
  const nameField =
    lang === "ar" ? `items.${index}.nameAr` : `items.${index}.nameEn`;
  const selectedName = lang === "ar" ? values.nameAr : values.nameEn;
  const lineTotal =
    Number(values.quantity || 0) * Number(values.unitPrice || 0);
  return (
    <div
      className="rounded-xl border bg-background p-4 shadow-xs"
      key={field.id}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">
            {t("itemNumber", { number: index + 1 })}
          </p>
          <p className="text-xs text-muted-foreground">{t("itemHint")}</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="text-destructive hover:text-destructive"
          onClick={onRemove}
          aria-label={t("removeItem")}
        >
          <Trash2 />
        </Button>
      </div>
      <div className="grid gap-4">
        <SearchSelect
          kind="products"
          label={t("selectProduct")}
          value={values.productId}
          selectedLabel={selectedName}
          resetKey={form.formState.isDirty}
          onChange={(product, typedName) => onSelect(index, product, typedName)}
          placeholder={t("searchProduct")}
          createLabel={t("addNewProduct")}
          lang={lang}
          errorLabel={t("searchError")}
          error={form.formState.errors.items?.[index]?.nameAr && t("required")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={t("description")}
            error={
              form.formState.errors.items?.[index]?.nameAr && t("required")
            }
            aria-invalid={Boolean(form.formState.errors.items?.[index]?.nameAr)}
            {...register(nameField)}
          />
          <Field
            label={t("manufacturer")}
            error={
              form.formState.errors.items?.[index]?.manufacturer &&
              t("required")
            }
            aria-invalid={Boolean(
              form.formState.errors.items?.[index]?.manufacturer,
            )}
            {...register(`items.${index}.manufacturer`)}
          />
          <Field
            label={t("quantity")}
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            error={
              form.formState.errors.items?.[index]?.quantity &&
              t("positiveQuantity")
            }
            aria-invalid={Boolean(
              form.formState.errors.items?.[index]?.quantity,
            )}
            {...register(`items.${index}.quantity`)}
          />
          <Field
            label={t("unit")}
            error={form.formState.errors.items?.[index]?.unit && t("required")}
            aria-invalid={Boolean(form.formState.errors.items?.[index]?.unit)}
            {...register(`items.${index}.unit`)}
          />
          <Field
            label={t("unitPrice")}
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            error={
              form.formState.errors.items?.[index]?.unitPrice &&
              t("nonnegativePrice")
            }
            aria-invalid={Boolean(
              form.formState.errors.items?.[index]?.unitPrice,
            )}
            {...register(`items.${index}.unitPrice`)}
          />
          <div className="flex min-h-9 flex-col justify-center rounded-md bg-primary/5 px-3 py-1.5 text-sm">
            <span className="text-xs text-muted-foreground">
              {t("lineTotal")}
            </span>
            <strong dir="ltr" className="text-base text-primary">
              {lineTotal.toFixed(2)} {currency}
            </strong>
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canMoveUp}
          onClick={onMoveUp}
        >
          <ArrowUp />
          {t("moveUp")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canMoveDown}
          onClick={onMoveDown}
        >
          <ArrowDown />
          {t("moveDown")}
        </Button>
      </div>
    </div>
  );
}

export function TermsEditor({
  form,
  t,
  termFields,
  appendTerm,
  removeTerm,
}) {
  const register = form.register;
  const fixed = [
    "deliveryPeriod",
    "deliveryLocation",
    "warranty",
    "commercialTerms",
  ];
  return (
    <Card>
      <SectionHeader
        icon={FileText}
        title={t("termsTitle")}
        description={t("termsDescription")}
      />
      <CardContent className="grid gap-4 p-5">
        {fixed.map((key) => (
          <label key={key} className="grid gap-1.5 text-sm">
            <Label>{t(key)}</Label>
            <Textarea rows={2} {...register(key)} />
          </label>
        ))}
        {termFields.map((field, index) => (
          <div key={field.id} className="rounded-lg border bg-muted/20 p-3">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-sm font-medium">
                {t("customTerm", { number: index + 1 })}
              </span>
              <div className="flex gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="text-destructive"
                  onClick={() => removeTerm(index)}
                  aria-label={t("removeTerm")}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,0.35fr)_minmax(0,0.65fr)]">
              <Field
                label={t("termTitle")}
                {...register(`customTerms.${index}.label`)}
              />
              <label className="grid gap-1.5 text-sm">
                <Label>{t("termValue")}</Label>
                <Textarea
                  rows={2}
                  {...register(`customTerms.${index}.value`)}
                />
              </label>
            </div>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          className="w-fit"
          onClick={() => appendTerm({ label: "", value: "" })}
        >
          <Plus />
          {t("addTerm")}
        </Button>
        <label className="grid gap-1.5 text-sm border-t pt-4">
          <Label>{t("notes")}</Label>
          <Textarea rows={4} {...register("notes")} />
        </label>
      </CardContent>
    </Card>
  );
}
