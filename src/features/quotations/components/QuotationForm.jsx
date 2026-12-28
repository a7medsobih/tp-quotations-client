import { useWatch } from "react-hook-form";
import { FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  ItemCard,
  SearchSelect,
  SectionHeader,
  TermsEditor,
} from "./QuotationEditorFields";

export default function FormBody({
  form,
  fields,
  append,
  remove,
  move,
  mutation,
  t,
  lang,
  selectCustomer,
  customerInputRef,
  selectProduct,
  termFields,
  appendTerm,
  removeTerm,
  moveTerm,
}) {
  const register = form.register;
  const watched = useWatch({
    control: form.control,
    name: ["companyNameAr", "companyNameEn", "customerId", "currency"],
  });
  const customerName =
    lang === "ar" ? watched[0] || watched[1] : watched[1] || watched[0];
  return (
    <form
      id="quotation-form"
      className="space-y-4"
      onSubmit={form.handleSubmit(
        (data) => mutation.mutate(data),
        () => {
          const first = document.querySelector(
            '#quotation-form [aria-invalid="true"]',
          );
          first?.focus();
        },
      )}
    >
      <Card>
        <SectionHeader
          icon={FileText}
          title={t("quotationInfo")}
          description={t("quotationInfoDescription")}
        />
        <CardContent className="grid gap-4 p-5 sm:grid-cols-3">
          <Field
            label={t("issueDate")}
            type="date"
            error={form.formState.errors.issueDate && t("required")}
            aria-invalid={Boolean(form.formState.errors.issueDate)}
            {...register("issueDate")}
          />
          <Field
            label={t("validUntil")}
            type="date"
            error={form.formState.errors.validUntil && t("invalidDateRange")}
            aria-invalid={Boolean(form.formState.errors.validUntil)}
            {...register("validUntil")}
          />
          <label className="grid gap-1.5 text-sm">
            <Label>{t("currency")}</Label>
            <select
              className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              {...register("currency")}
            >
              <option value="EGP">EGP — {t("egyptianPound")}</option>
              <option value="USD">USD — {t("usDollar")}</option>
              <option value="EUR">EUR — {t("euro")}</option>
            </select>
          </label>
        </CardContent>
      </Card>
      <Card>
        <SectionHeader
          icon={FileText}
          title={t("customerDetails")}
          description={t("customerDescription")}
        />
        <CardContent className="grid gap-4 p-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <SearchSelect
              kind="customers"
              label={t("selectCustomer")}
              value={watched[2]}
              selectedLabel={customerName}
              resetKey={form.formState.isDirty}
              onChange={selectCustomer}
              inputRef={customerInputRef}
              placeholder={t("searchCustomer")}
              createLabel={t("addNewCustomer")}
              errorLabel={t("searchError")}
              lang={lang}
              error={form.formState.errors.companyNameAr && t("required")}
            />
          </div>
          <Field
            label={lang === "ar" ? t("companyNameAr") : t("companyNameEn")}
            error={form.formState.errors.companyNameAr && t("required")}
            aria-invalid={Boolean(form.formState.errors.companyNameAr)}
            {...register(lang === "ar" ? "companyNameAr" : "companyNameEn")}
          />
          <Field label={t("contact")} {...register("contactName")} />
          <Field
            label={t("phone")}
            type="tel"
            inputMode="tel"
            {...register("phone")}
          />
        </CardContent>
      </Card>
      <Card>
        <SectionHeader
          icon={Plus}
          title={t("itemsTitle")}
          description={t("itemsDescription")}
        />
        <CardContent className="space-y-4 p-5">
          {fields.map((field, index) => (
            <ItemCard
              key={field.id}
              field={field}
              index={index}
              form={form}
              lang={lang}
              t={t}
              currency={watched[3]}
              onSelect={selectProduct}
              onRemove={() => remove(index)}
              onMoveUp={() => move(index, index - 1)}
              onMoveDown={() => move(index, index + 1)}
              canMoveUp={index > 0}
              canMoveDown={index < fields.length - 1}
            />
          ))}
          <Button
            type="button"
            variant="outline"
            className="w-fit"
            onClick={() =>
              append({
                quantity: 1,
                unit: t("defaultUnit"),
                unitPrice: 0,
                manufacturer: "",
              })
            }
          >
            <Plus /> {t("addItem")}
          </Button>
        </CardContent>
      </Card>
      <TermsEditor
        {...{ form, t, termFields, appendTerm, removeTerm, moveTerm }}
      />
    </form>
  );
}
