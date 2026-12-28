import { useParams } from "react-router-dom";
import { useRef } from "react";
import { toast } from "sonner";
import FormBody from "@/features/quotations/components/QuotationForm";
import QuotationEditorActions from "@/features/quotations/components/QuotationEditorActions";
import PreviewPanel from "@/features/quotations/components/QuotationPreview";
import QuotationDocument from "@/components/quotation/QuotationDocument";
import { useQuotationEditorController } from "@/features/quotations/hooks/useQuotationEditorController";

export default function QuotationEditor() {
  const { id } = useParams();
  return <QuotationEditorScreen key={id || "new"} id={id} />;
}

function QuotationEditorScreen({ id }) {
  const customerInputRef = useRef(null);
  const editor = useQuotationEditorController(id);
  const {
    edit,
    t,
    i18n,
    lang,
    tab,
    setTab,
    form,
    fields,
    append,
    remove,
    move,
    termFields,
    appendTerm,
    removeTerm,
    mutation,
    submitQuotation,
    resetQuotation,
    selectCustomer,
    selectProduct,
    draftRestored,
    saved,
    saveFlow,
    documentQuotation,
    documentT,
    previewQuotation,
    pdfPageRefs,
    onPaginated,
  } = editor;

  if (edit && saved.isPending) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        {t("loading")}
      </div>
    );
  }
  if (edit && saved.isError) {
    return (
      <p role="alert" className="p-8 text-center text-destructive">
        {t("loadingFailed")}
      </p>
    );
  }

  const busy =
    mutation.isPending ||
    saveFlow.state === "saving" ||
    saveFlow.state === "generating";
  const canSave = edit
    ? form.formState.isDirty || draftRestored
    : !saveFlow.quotation;
  const handleReset = () => {
    resetQuotation();
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.requestAnimationFrame(() => customerInputRef.current?.focus());
  };

  return (
    <main className="relative min-w-0 overflow-x-clip pb-20 lg:pb-0">
      <div className="sticky top-0 z-30 pb-2">
        <QuotationEditorActions
          edit={edit}
          t={t}
          lang={lang}
          onToggleLanguage={() =>
            i18n.changeLanguage(lang === "ar" ? "en" : "ar")
          }
          quotation={documentQuotation}
          downloadUrl={saveFlow.pdfUrl}
          busy={busy}
          preparingPdf={saveFlow.state === "generating"}
          pdfFailed={saveFlow.state === "error" && Boolean(saveFlow.quotation)}
          canSave={canSave}
          isDirty={form.formState.isDirty}
          onReset={handleReset}
          tab={tab}
          onToggleTab={() => setTab(tab === "form" ? "preview" : "form")}
          onMobileSave={() => {
            setTab("form");
            form.handleSubmit(submitQuotation)();
          }}
          onRetryPdf={
            !edit && saveFlow.state === "error"
              ? () =>
                  saveFlow
                    .retryPdf()
                    .catch(() => toast.error(t("pdfGenerationFailed")))
              : null
          }
        />
      </div>

      <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <section
          className={`min-w-0 ${tab === "preview" ? "hidden lg:block" : ""}`}
          aria-label={t("formTab")}
        >
          <FormBody
            form={form}
            fields={fields}
            append={append}
            remove={remove}
            move={move}
            mutation={{ ...mutation, mutate: submitQuotation }}
            edit={edit}
            t={t}
            lang={lang}
            selectCustomer={selectCustomer}
            customerInputRef={customerInputRef}
            selectProduct={selectProduct}
            termFields={termFields}
            appendTerm={appendTerm}
            removeTerm={removeTerm}
          />
        </section>

        <aside
          className={`min-w-0 lg:sticky lg:top-[6.5rem] lg:self-start ${tab === "form" ? "hidden lg:block" : ""}`}
          aria-label={t("livePreview")}
        >
          <PreviewPanel quotation={previewQuotation} t={t} />
        </aside>
      </div>

      {!edit && documentQuotation && (
        <div
          className="pointer-events-none absolute left-[-100000px] top-0 w-[794px] bg-white"
          aria-hidden="true"
        >
          <QuotationDocument
            quotation={documentQuotation}
            t={documentT}
            pageRefs={pdfPageRefs}
            onPaginated={onPaginated}
          />
        </div>
      )}
    </main>
  );
}
