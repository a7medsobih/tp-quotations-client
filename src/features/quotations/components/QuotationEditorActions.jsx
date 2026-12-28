import { AlertDialog } from "@base-ui/react/alert-dialog";
import {
  Download,
  ExternalLink,
  Languages,
  RotateCcw,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function QuotationEditorActions({
  edit,
  t,
  lang,
  onToggleLanguage,
  quotation,
  downloadUrl,
  busy,
  preparingPdf,
  pdfFailed,
  canSave,
  isDirty,
  onReset,
  tab,
  onToggleTab,
  onMobileSave,
  onRetryPdf,
}) {
  const saveLabel = busy
    ? t(preparingPdf ? "preparingPdf" : "saving")
    : t(edit ? "updateQuotation" : "saveQuotation");
  const resetNeedsConfirmation = isDirty || pdfFailed;
  const resetDisabled = busy || (!isDirty && !quotation);
  const resetLabel = t(quotation ? "startNewQuotation" : "resetQuotation");

  const renderResetButton = (confirm = false) => (
    <Button
      type="button"
      variant="outline"
      disabled={resetDisabled}
      onClick={confirm ? undefined : onReset}
    >
      <RotateCcw />
      {resetLabel}
    </Button>
  );

  return (
    <>
      <header className="flex min-h-[4.5rem] items-center justify-between gap-4 rounded-[0.9rem] border border-border bg-background p-3 shadow-[0_8px_24px_rgb(15_23_42_/_6%)] max-[40rem]:items-start max-[40rem]:flex-col">
        <div className="min-w-0">
          <p className="text-sm font-semibold">
            {t(edit ? "editQuotation" : "newQuotation")}
          </p>
          {quotation?.quotationNumber && (
            <p className="text-sm font-semibold" dir="ltr">
              {t("quotationNumberLabel")}: {quotation.quotationNumber}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 max-[40rem]:w-full">
          <Button type="button" variant="outline" onClick={onToggleLanguage}>
            <Languages />
            {lang === "ar"
              ? "English"
              : "\u0627\u0644\u0639\u0631\u0628\u064a\u0629"}
          </Button>
          {downloadUrl && (
            <>
              <Button
                type="button"
                variant="outline"
                as="a"
                href={downloadUrl}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink />
                {t("openPdf")}
              </Button>
            </>
          )}
          <Button
            type="submit"
            form="quotation-form"
            className="hidden lg:inline-flex"
            disabled={!canSave || busy}
          >
            <Save />
            {saveLabel}
          </Button>
          {!edit &&
            (resetNeedsConfirmation ? (
              <AlertDialog.Root>
                <AlertDialog.Trigger render={renderResetButton(true)} />
                <AlertDialog.Portal>
                  <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-black/50" />
                  <AlertDialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <AlertDialog.Popup className="w-full max-w-md rounded-lg border bg-background p-6 text-foreground shadow-lg">
                      <AlertDialog.Title className="text-lg font-semibold">
                        {t("resetConfirmTitle")}
                      </AlertDialog.Title>
                      <AlertDialog.Description className="mt-2 text-sm text-muted-foreground">
                        {t(
                          pdfFailed
                            ? "resetConfirmPdfFailed"
                            : "resetConfirmMessage",
                        )}
                      </AlertDialog.Description>
                      <div className="mt-6 flex justify-end gap-2">
                        <AlertDialog.Close
                          render={<Button type="button" variant="outline" />}
                        >
                          {t("cancel")}
                        </AlertDialog.Close>
                        <AlertDialog.Close
                          render={
                            <Button
                              type="button"
                              variant="destructive"
                              onClick={onReset}
                            />
                          }
                        >
                          {t("clear")}
                        </AlertDialog.Close>
                      </div>
                    </AlertDialog.Popup>
                  </AlertDialog.Viewport>
                </AlertDialog.Portal>
              </AlertDialog.Root>
            ) : (
              renderResetButton()
            ))}
          {!edit && quotation && onRetryPdf && (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={onRetryPdf}
            >
              {t("retryPdf")}
            </Button>
          )}
        </div>
      </header>

      <div className="fixed inset-x-0 bottom-[env(safe-area-inset-bottom,0px)] z-40 grid grid-cols-2 gap-2 border-t border-border bg-background/95 p-3 backdrop-blur-[14px] lg:hidden">
        <Button type="button" variant="outline" onClick={onToggleTab}>
          {t(tab === "form" ? "previewTab" : "backToEdit")}
        </Button>
        <Button
          type="button"
          disabled={!canSave || busy}
          onClick={onMobileSave}
        >
          <Save />
          {saveLabel}
        </Button>
      </div>
    </>
  );
}
