import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  getQuotation,
  updateQuotation,
} from "../services/quotationService";
import { useSaveAndOpenQuotation } from "./useSaveAndOpenQuotation";
import {
  createPreviewQuotation,
  createQuotationPayload,
  mapQuotationToForm,
} from "../utils/quotationEditorData";
import { schema, defaultTerms, today, after7 } from "../schemas/quotationSchema";
import { toast } from "sonner";

export function useQuotationEditorController(id) {
  const edit = Boolean(id);
  const { t, i18n } = useTranslation(["quotation", "common"]);
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("form");
  const lang = i18n.language.startsWith("en") ? "en" : "ar";
  const previousLang = useRef(lang);
  const initialized = useRef(false);
  const submitLock = useRef(false);
  const pdfPageRefs = useRef([]);
  const pageWaiter = useRef(null);
  const pagesReady = useRef(false);

  const waitForPages = useCallback(
    () => {
      if (pagesReady.current) return Promise.resolve();
      return new Promise((resolve) => {
        pageWaiter.current = resolve;
      });
    },
    [],
  );
  const onPaginated = useCallback(() => {
    pagesReady.current = true;
    pageWaiter.current?.();
    pageWaiter.current = null;
  }, []);
  const saveFlow = useSaveAndOpenQuotation({
    getPageNodes: () => pdfPageRefs.current.filter(Boolean),
    waitForPages,
  });

  const getDefaultValues = useCallback(() => ({
    customerId: "",
    companyNameAr: "",
    companyNameEn: "",
    contactName: "",
    phone: "",
    issueDate: today(),
    validUntil: after7(),
    currency: "EGP",
    items: [{ quantity: 1, unit: t("defaultUnit"), unitPrice: 0, manufacturer: "" }],
    ...Object.fromEntries(defaultTerms.map(({ key, value }) => [key, t(value)])),
    customTerms: [],
    notes: "",
  }), [t]);

  const draftKey = `quotation-draft:${id || "new"}`;
  const [initialDraft] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(draftKey));
    } catch {
      return null;
    }
  });
  const [draftRestored, setDraftRestored] = useState(Boolean(initialDraft));
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      ...getDefaultValues(),
      ...(!edit && initialDraft ? initialDraft : {}),
    },
    mode: "onChange",
  });
  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: "items",
  });
  const {
    fields: termFields,
    append: appendTerm,
    remove: removeTerm,
  } = useFieldArray({ control: form.control, name: "customTerms" });
  const values = useWatch({ control: form.control });
  const deferredValues = useDeferredValue(values);
  const saved = useQuery({
    queryKey: ["quotation", id],
    queryFn: () => getQuotation(id),
    enabled: edit,
  });

  useEffect(() => {
    if (!saved.data || initialized.current) return;
    initialized.current = true;
    form.reset(initialDraft || mapQuotationToForm(saved.data));
  }, [saved.data, form, initialDraft]);

  useEffect(() => {
    if (previousLang.current === lang) return;
    const oldLang = previousLang.current;
    for (const { key, value } of defaultTerms) {
      const current = form.getValues(key);
      if (!current || current === t(value, { lng: oldLang })) {
        form.setValue(key, t(value, { lng: lang }), { shouldDirty: false });
      }
    }
    previousLang.current = lang;
  }, [lang, form, t]);

  const mutation = useMutation({
    mutationFn: ({ data }) => {
      const payload = createQuotationPayload(data, lang, form, defaultTerms);
      return edit ? updateQuotation(id, payload) : saveFlow.saveAndOpen(payload);
    },
    onSuccess: (quotation) => {
      submitLock.current = false;
      if (!quotation?._id) return;
      form.reset(form.getValues());
      try {
        sessionStorage.removeItem(draftKey);
      } catch {
        // Session storage can be disabled by the browser.
      }
      setDraftRestored(false);
      queryClient.setQueryData(["quotation", quotation._id], quotation);
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
      toast.success(t("saved", { number: quotation.quotationNumber }));
    },
    onError: (error) => {
      submitLock.current = false;
      const code = error.response?.data?.code || error.message;
      toast.error(
        t(error.quotationSaved ? "pdfGenerationFailed" : `apiErrors.${code}`, {
          defaultValue: t("saveFailed"),
        }),
      );
    },
  });

  const submitQuotation = useCallback((data) => {
    if (submitLock.current) return;
    submitLock.current = true;
    mutation.mutate({ data });
  }, [mutation]);

  const resetQuotation = useCallback(() => {
    form.reset(getDefaultValues());
    saveFlow.reset();
    mutation.reset();
    submitLock.current = false;
    setDraftRestored(false);
    setTab("form");
    pagesReady.current = false;
    try {
      sessionStorage.removeItem(draftKey);
    } catch {
      // Session storage can be disabled by the browser.
    }
    toast.success(t("resetDone"));
  }, [draftKey, form, getDefaultValues, mutation, saveFlow, t]);

  const selectCustomer = useCallback((customer, typedName) => {
    if (!customer) {
      form.setValue("customerId", "", { shouldDirty: true });
      form.setValue(lang === "ar" ? "companyNameAr" : "companyNameEn", typedName || "", {
        shouldDirty: true,
      });
      return;
    }
    form.setValue("customerId", customer._id, { shouldDirty: true });
    form.setValue("companyNameAr", customer.companyNameAr || "", { shouldDirty: true });
    form.setValue("companyNameEn", customer.companyNameEn || "", { shouldDirty: true });
    form.setValue("contactName", customer.contactName || "", { shouldDirty: true });
    form.setValue("phone", customer.phone || "", { shouldDirty: true });
  }, [form, lang]);

  const selectProduct = useCallback((index, product, typedName) => {
    if (!product) {
      form.setValue(`items.${index}.productId`, "", { shouldDirty: true });
      form.setValue(`items.${index}.${lang === "ar" ? "nameAr" : "nameEn"}`, typedName || "", {
        shouldDirty: true,
      });
      return;
    }
    form.setValue(`items.${index}.productId`, product._id, { shouldDirty: true });
    form.setValue(`items.${index}.nameAr`, product.nameAr || "", { shouldDirty: true });
    form.setValue(`items.${index}.nameEn`, product.nameEn || "", { shouldDirty: true });
    form.setValue(`items.${index}.manufacturer`, product.manufacturer || "", {
      shouldDirty: true,
    });
    form.setValue(`items.${index}.unitPrice`, product.defaultPrice || 0, {
      shouldDirty: true,
    });
  }, [form, lang]);

  useEffect(() => {
    if ((edit && !saved.data) || !form.formState.isDirty) return;
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(values));
    } catch {
      // Session storage can be disabled by the browser.
    }
  }, [draftKey, edit, form.formState.isDirty, saved.data, values]);

  const documentQuotation = saveFlow.quotation || saved.data;
  const documentT = i18n.getFixedT(documentQuotation?.language || lang, ["quotation", "common"]);
  const previewQuotation = useMemo(
    () => createPreviewQuotation(deferredValues, documentQuotation, lang),
    [deferredValues, documentQuotation, lang],
  );

  return {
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
  };
}
