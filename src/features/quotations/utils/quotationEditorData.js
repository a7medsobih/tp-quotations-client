export function mapQuotationToForm(quotation) {
  return {
    customerId: quotation.customerId,
    companyNameAr: quotation.customerSnapshot?.companyNameAr || "",
    companyNameEn: quotation.customerSnapshot?.companyNameEn || "",
    contactName: quotation.customerSnapshot?.contactName || "",
    phone: quotation.customerSnapshot?.phone || "",
    issueDate: String(quotation.issueDate).slice(0, 10),
    validUntil: String(quotation.validUntil).slice(0, 10),
    currency: quotation.currency,
    items: quotation.items.map((item) => ({
      productId: item.productId,
      nameAr: item.snapshot?.nameAr || "",
      nameEn: item.snapshot?.nameEn || "",
      manufacturer: item.snapshot?.manufacturer || "",
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unitPrice,
    })),
    ...Object.fromEntries(
      Object.entries(quotation.terms || {})
        .filter(([key]) => key !== "customTerms")
        .map(([key, entry]) => [
          key,
          typeof entry === "object" ? entry.value : entry,
        ]),
    ),
    customTerms: quotation.terms?.customTerms || [],
    notes: quotation.notes || "",
  };
}

export function createQuotationPayload(data, language, form, defaultTerms) {
  return {
    language,
    issueDate: data.issueDate,
    validUntil: data.validUntil,
    currency: data.currency,
    customerId: data.customerId || undefined,
    customer: data.customerId
      ? undefined
      : {
          companyNameAr: data.companyNameAr || undefined,
          companyNameEn: data.companyNameEn || undefined,
          contactName: data.contactName,
          phone: data.phone,
        },
    items: data.items.map((item) => ({
      productId: item.productId || undefined,
      product: item.productId
        ? undefined
        : {
            nameAr: item.nameAr || undefined,
            nameEn: item.nameEn || undefined,
            manufacturer: item.manufacturer,
            defaultPrice: Number(item.unitPrice),
          },
      quantity: Number(item.quantity),
      unit: item.unit,
      unitPrice: Number(item.unitPrice),
    })),
    terms: {
      ...Object.fromEntries(
        defaultTerms.map(({ key }) => [
            key,
            {
              value: data[key],
              source: form.getFieldState(key).isDirty ? "custom" : "default",
            },
          ],
        ),
      ),
      customTerms: data.customTerms.filter(
        (term) => term.label.trim() || term.value.trim(),
      ),
    },
    notes: data.notes,
  };
}

export function createPreviewQuotation(values, saved, language) {
  const items = (values.items || []).map((item) => ({
    productId: item.productId,
    snapshot: {
      nameAr: item.nameAr,
      nameEn: item.nameEn,
      manufacturer: item.manufacturer,
    },
    quantity: Number(item.quantity || 0),
    unit: item.unit,
    unitPrice: Number(item.unitPrice || 0),
    lineTotal: Number(item.quantity || 0) * Number(item.unitPrice || 0),
  }));
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const vatAmount = Math.round(subtotal * 14) / 100;

  return {
    ...(saved || {}),
    quotationNumber: saved?.quotationNumber,
    issueDate: values.issueDate,
    validUntil: values.validUntil,
    language,
    currency: values.currency || "EGP",
    customerSnapshot: {
      companyNameAr: values.companyNameAr,
      companyNameEn: values.companyNameEn,
      contactName: values.contactName,
      phone: values.phone,
    },
    items,
    subtotal,
    vatAmount,
    grandTotal: subtotal + vatAmount,
    terms: {
      deliveryPeriod: values.deliveryPeriod,
      deliveryLocation: values.deliveryLocation,
      warranty: values.warranty,
      commercialTerms: values.commercialTerms,
      customTerms: values.customTerms || [],
    },
    notes: values.notes || "",
  };
}
