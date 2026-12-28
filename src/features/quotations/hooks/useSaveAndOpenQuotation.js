import { useCallback, useRef, useState } from "react";
import {
  createQuotation,
  generateQuotationPdf,
} from "../services/quotationService";
import { buildDocumentHtml } from "../lib/build-document-html";

export function useSaveAndOpenQuotation({ getPageNodes, waitForPages }) {
  const [state, setState] = useState("idle");
  const [quotation, setQuotation] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);
  const busy = useRef(false);

  const makePdf = useCallback(async (saved) => {
    setState("generating");
    await waitForPages();
    await document.fonts.ready;
    const node = getPageNodes()[0]?.closest(".quotation-document");
    const html = buildDocumentHtml(node);
    const result = await generateQuotationPdf(saved._id, html);
    setPdfUrl(result.url);
    setQuotation(result.quotation);
    setState("done");
    return result.quotation;
  }, [getPageNodes, waitForPages]);

  const saveAndOpen = useCallback(async (payload) => {
    if (busy.current) return;
    busy.current = true;
    setState("saving");
    let saved;
    try {
      saved = await createQuotation(payload);
      setQuotation(saved);
      return await makePdf(saved);
    } catch (error) {
      setState("error");
      error.quotationSaved = Boolean(saved);
      throw error;
    } finally {
      busy.current = false;
    }
  }, [makePdf]);

  const retryPdf = useCallback(async () => {
    if (!quotation || busy.current) return;
    busy.current = true;
    try {
      return await makePdf(quotation);
    } catch (error) {
      setState("error");
      throw error;
    } finally {
      busy.current = false;
    }
  }, [makePdf, quotation]);

  const reset = useCallback(() => {
    busy.current = false;
    setState("idle");
    setQuotation(null);
    setPdfUrl(null);
  }, []);

  return { state, quotation, pdfUrl, saveAndOpen, retryPdf, reset };
}
