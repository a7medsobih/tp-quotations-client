import { useTranslation } from "react-i18next";
import QuotationDocument from "@/components/quotation/QuotationDocument";
const sample = {
  quotationNumber: "TP-2026-001",
  issueDate: "22/12/2026",
  validUntil: "29/12/2026",
  currency: "EGP",
  language: "ar",
  customer: {
    company: "شركة النور للمقاولات",
    attention: "عناية م. أحمد",
    contact: "Ahmed / أحمد",
    phone: "+20 100 123 4567",
  },
  items: Array.from({ length: 18 }, (_, i) => ({
    id: i,
    description:
      i === 1
        ? "صمام تحكم صناعي متعدد المراحل مع وصف فني طويل للغاية لاختبار التفاف النص والحفاظ على مساحة الجدول ووصف مختلط Valve assembly 4 inch"
        : "محرك كهربائي صناعي Industrial motor موديل X-" + (i + 1),
    manufacturer: "Technopneumatic / TP",
    quantity: i + 1,
    unit: "قطعة",
    unitPrice: 1250.5,
    lineTotal: (i + 1) * 1250.5,
  })),
  subtotal: 23759.5,
  vatRate: 14,
  vatAmount: 3326.33,
  grandTotal: 27085.83,
  notes: "اختبار معاينة فقط — بيانات عربية وEnglish mixed.",
  terms: [
    { key: "delivery", text: "خلال 7 إلى 10 أيام عمل من أمر الشراء." },
    { key: "location", text: "التوصيل إلى مخازن العميل." },
    { key: "warranty", text: "ضمان 12 شهرًا ضد عيوب التصنيع." },
    { key: "commercial", text: "الأسعار لا تشمل الضريبة. العرض ساري 7 أيام." },
  ],
};
export default function QuotationDocumentPreview() {
  const { t, i18n } = useTranslation("quotation");
  return (
    <main className="min-h-screen bg-muted p-5">
      <div className="mx-auto mb-4 flex max-w-[210mm] justify-end gap-2 print:hidden">
        <button
          className="rounded border bg-background px-3 py-2"
          onClick={() =>
            i18n.changeLanguage(i18n.language === "ar" ? "en" : "ar")
          }
        >
          {i18n.language === "ar" ? "English" : "العربية"}
        </button>
        <button
          className="rounded border bg-background px-3 py-2"
          onClick={() => window.print()}
        >
          {t("print")}
        </button>
      </div>
      <QuotationDocument
        data={{ ...sample, language: i18n.language === "en" ? "en" : "ar" }}
        t={t}
      />
    </main>
  );
}
