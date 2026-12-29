import { useLayoutEffect, useMemo, useRef } from "react";
import "./quotation-print.css";
import { quotationCompany } from "./quotationCompany";
import { usePagination } from "./usePagination";

const MAX_TEXT_PART = 140;

function splitText(value, limit = MAX_TEXT_PART) {
  const text = String(value ?? "").trim() || "—";
  const characters = Array.from(text);
  const parts = [];

  while (characters.length) {
    let end = Math.min(limit, characters.length);
    if (end < characters.length) {
      const boundary = characters.lastIndexOf(" ", end);
      if (boundary > Math.floor(limit * 0.6)) end = boundary + 1;
    }
    parts.push(characters.splice(0, end).join(""));
  }

  return parts;
}

function formatDate(value, language) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(language === "ar" ? "ar-EG" : "en-GB");
}

function formatMoney(value, currency, language) {
  return new Intl.NumberFormat(language === "ar" ? "ar-EG" : "en-GB", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(value ?? 0);
}

function mapQuotation(quotation = {}) {
  const language = quotation.language === "en" ? "en" : "ar";
  const customer = quotation.customerSnapshot || {};
  const items = quotation.items || [];
  const customerName =
    customer[language === "ar" ? "companyNameAr" : "companyNameEn"] ||
    customer.companyNameEn ||
    customer.companyNameAr ||
    "";

  return {
    quotationNumber: quotation.quotationNumber || "",
    language,
    currency: quotation.currency || "EGP",
    issueDate: formatDate(quotation.issueDate, language),
    validUntil: formatDate(quotation.validUntil, language),
    customer: {
      company: customerName,
      attention: customer.contactName || "",
      contact: customer.phone || "",
    },
    items: items.map((item, index) => ({
      id: item._id || index,
      description:
        item.snapshot?.[language === "ar" ? "nameAr" : "nameEn"] ||
        item.snapshot?.nameEn ||
        item.snapshot?.nameAr ||
        "",
      manufacturer: item.snapshot?.manufacturer || "",
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
    subtotal: quotation.subtotal,
    vatAmount: quotation.vatAmount,
    grandTotal: quotation.grandTotal,
    notes: quotation.notes || "",
    terms: Object.entries(quotation.terms || {})
      .filter(([key]) => key !== "customTerms")
      .map(([key, entry]) => ({
        labelKey:
          {
            deliveryPeriod: "delivery",
            deliveryLocation: "location",
            warranty: "warranty",
            commercialTerms: "commercial",
          }[key] || key,
        text: typeof entry === "object" ? entry?.value : entry,
      }))
      .concat(
        (quotation.terms?.customTerms || []).map(({ label, value }) => ({
          label,
          text: value,
        })),
      ),
  };
}

function createBlocks(data, t) {
  const blocks = [];
  const push = (block) =>
    blocks.push({ id: `block-${blocks.length}`, ...block });

  push({ kind: "meta" });

  push({
    kind: "customer",
    fields: [
      { labelKey: "companyName", text: data.customer.company || "—" },
      { labelKey: "attention", text: data.customer.attention || "—" },
      { labelKey: "contact", text: data.customer.contact || "—" },
    ],
  });
  splitText(t("greeting", { company: data.customer.company }), 140).forEach(
    (text) => push({ kind: "customerIntro", text }),
  );
  push({ kind: "customerIntro", text: t("intro") });

  data.items.forEach((item, itemIndex) => {
    const descriptions = splitText(item.description, MAX_TEXT_PART);
    const manufacturers = splitText(item.manufacturer, MAX_TEXT_PART);
    const parts = Math.max(descriptions.length, manufacturers.length);

    for (let part = 0; part < parts; part += 1) {
      push({
        kind: "item",
        section: "items",
        item,
        itemIndex,
        part,
        description: descriptions[part] || "",
        manufacturer: manufacturers[part] || "",
        firstPart: part === 0,
      });
    }
  });

  push({ kind: "totals" });

  const noteParagraphs = data.notes
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  noteParagraphs.forEach((paragraph) => {
    splitText(paragraph, 200).forEach((text) =>
      push({ kind: "note", section: "notes", text }),
    );
  });

  data.terms.forEach((term) => {
    const values = splitText(term.text, 200);
    const labels = splitText(term.label || t(term.labelKey), 100);
    const parts = Math.max(values.length, labels.length);
    for (let part = 0; part < parts; part += 1) {
      push({
        kind: "term",
        section: "terms",
        label: labels[part] || "",
        text: values[part] || "",
        part,
      });
    }
  });
  push({ kind: "approval" });
  return blocks;
}

function SectionTitle({ children }) {
  return (
    <h2 className="border-b border-[#36c8d2] px-1 pb-1 pt-2 text-[13pt] font-bold text-[#0b344d]">
      {children}
    </h2>
  );
}

function Bdi({ children, ...props }) {
  return (
    <bdi dir="auto" {...props}>
      {children || "—"}
    </bdi>
  );
}

function PageHeader({ data, t }) {
  const company = quotationCompany[data.language];
  return (
    <header className="flex h-[80px] shrink-0 items-center gap-4 border-b border-[#36c8d2]">
      <img
        src="/technoneumatic_logo.png"
        alt={t("logoAlt")}
        className="size-16 shrink-0 object-contain"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <strong className="text-[21pt] leading-tight text-[#0b344d]">
          {company.name}
        </strong>
        <span className="text-[9pt] font-bold text-[#36c8d2]">
          {company.subtitle}
        </span>
      </div>
      {data.quotationNumber && (
        <bdi dir="ltr" className="text-[9pt] font-semibold text-[#18384a]">
          {data.quotationNumber}
        </bdi>
      )}
    </header>
  );
}

function PageFooter({ data, t, page, total }) {
  const company = quotationCompany[data.language];
  return (
    <footer className="absolute inset-x-[53px] bottom-[23px] border-t border-[#dce8eb] bg-white pt-2 text-xs text-[#647985]">
      <div className="grid grid-cols-2 gap-x-8 gap-y-1">
        {/* Column 2 */}
        <div className="flex flex-col gap-1">
          <span>{company.branch}</span>
          <span>{company.showroom}</span>
        </div>

        <div className="flex flex-col gap-1">
          <span dir="ltr">{company.phones}</span>
          <a
            className="text-[#22c7d5] no-underline"
            href={`mailto:${company.email}`}
            dir="ltr"
            target="_blank"
            rel="noopener noreferrer"
          >
            {company.email}
          </a>
          <a
            className="text-[#22c7d5] no-underline"
            href={`https://${company.website}`}
            dir="ltr"
            target="_blank"
            rel="noopener noreferrer"
          >
            {company.website}
          </a>
        </div>
      </div>

      <small className="mt-2 block text-center">
        {t("page", { page, total })}
      </small>
    </footer>
  );
}

function MetaBlock({ data, t }) {
  return (
    <div className="grid grid-cols-3 border-b border-[#d7e8eb] bg-[#eaf6f8]">
      {[
        ["issueDate", data.issueDate],
        ["validUntil", data.validUntil],
        ["currency", data.currency],
      ].map(([label, value]) => (
        <div
          key={label}
          className="grid gap-1 border-e border-white px-3 py-2 last:border-e-0"
        >
          <small className="text-[8pt] text-[#647985]">{t(label)}</small>
          <strong className="text-[10pt]">{value}</strong>
        </div>
      ))}
    </div>
  );
}

function CustomerBlock({ block, t }) {
  return (
    <div className="grid grid-cols-3 border border-[#d7e8eb] text-[9pt]">
      {block.fields.map(({ labelKey, text }) => (
        <div
          key={labelKey}
          className="grid min-w-0 content-start gap-1 border-e border-[#d7e8eb] px-2 py-1.5 last:border-e-0"
        >
          <small className="text-[8pt] text-[#647985]">{t(labelKey)}</small>
          <strong className="break-words">
            <Bdi>{text}</Bdi>
          </strong>
        </div>
      ))}
    </div>
  );
}

const ITEM_COLUMNS = [
  "no",
  "description",
  "manufacturer",
  "quantity",
  "unit",
  "unitPrice",
  "total",
];
const ITEM_GRID = "grid grid-cols-[6%_29%_16%_8%_8%_16.5%_16.5%]";

function ItemsHeader({ t }) {
  return (
    <div className="pb-1">
      <SectionTitle>{t("itemsTitle")}</SectionTitle>
      <div
        role="row"
        className={`${ITEM_GRID} bg-[#0b344d] text-[7.5pt] font-bold text-white`}
      >
        {ITEM_COLUMNS.map((column) => (
          <div
            key={column}
            role="columnheader"
            className="min-w-0 px-1 py-2 text-center"
          >
            {t(column)}
          </div>
        ))}
      </div>
    </div>
  );
}

function ItemBlock({ block, data }) {
  const { item, itemIndex, firstPart } = block;
  const cellClass =
    "min-w-0 break-words border-b border-e border-[#dce8eb] px-1 py-1 text-center align-top";
  return (
    <div
      role="row"
      className={`${ITEM_GRID} text-[7.5pt] ${itemIndex % 2 ? "bg-[#eaf6f8]" : "bg-white"}`}
    >
      <div role="cell" className={cellClass}>
        {firstPart ? itemIndex + 1 : ""}
      </div>
      <div role="cell" className={`${cellClass} text-start`}>
        <Bdi>{block.description}</Bdi>
      </div>
      <div role="cell" className={cellClass}>
        <Bdi>{block.manufacturer}</Bdi>
      </div>
      <div role="cell" className={cellClass}>
        {firstPart ? item.quantity : ""}
      </div>
      <div role="cell" className={cellClass}>
        {firstPart ? item.unit : ""}
      </div>
      <div role="cell" dir="ltr" className={cellClass}>
        {firstPart
          ? formatMoney(item.unitPrice, data.currency, data.language)
          : ""}
      </div>
      <div role="cell" dir="ltr" className={cellClass}>
        {firstPart
          ? formatMoney(item.lineTotal, data.currency, data.language)
          : ""}
      </div>
    </div>
  );
}

function TotalsBlock({ data, t }) {
  return (
    <section className="px-2 py-2">
      <SectionTitle>{t("financialSummary")}</SectionTitle>
      <div className="grid gap-1 pt-1">
        {[
          ["subtotal", data.subtotal],
          ["vat", data.vatAmount],
          ["grandTotal", data.grandTotal],
        ].map(([label, value], index) => (
          <div
            key={label}
            className={`flex justify-between gap-4 border-b border-[#dce8eb] px-2 py-2 text-[9pt] ${index === 2 ? "bg-[#0b344d] font-bold text-white" : ""}`}
          >
            <span>{t(label, { rate: 14 })}</span>
            <strong dir="ltr">
              {formatMoney(value, data.currency, data.language)}
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function TermBlock({ block }) {
  return (
    <div className="grid grid-cols-[27%_73%] text-[8pt]">
      <strong className="border border-[#dce8eb] bg-[#eaf6f8] px-2 py-2 text-start text-[#0b344d]">
        <Bdi>{block.label}</Bdi>
      </strong>
      <span className="break-words border border-[#dce8eb] px-2 py-2 text-start">
        <Bdi>{block.text}</Bdi>
      </span>
    </div>
  );
}

function ApprovalBlock({ data, t }) {
  const company = quotationCompany[data.language];
  return (
    <section className="px-2 py-2">
      <SectionTitle>{t("approvalTitle")}</SectionTitle>
      <div className="grid grid-cols-2 text-[10pt]">
        <div className="flex flex-col justify-center bg-[#eaf6f8] px-3 py-2">
          <strong>{company.approver}</strong>
          <small className="text-[8pt] text-[#647985]">
            {t("approvalRole")}
          </small>
        </div>
        <div className="flex items-center justify-center bg-[#eaf6f8] ">
          <img
            src="/Signature.png"
            alt={t("signatureAlt")}
            className="h-[76px]   object-contain"
          />
        </div>
      </div>
      <p className="px-2 py-3 text-center text-[14pt] font-bold text-[#36c8d2]">
        {t("thankYou")}
      </p>
    </section>
  );
}

function renderBlock(block, data, t) {
  switch (block.kind) {
    case "meta":
      return <MetaBlock data={data} t={t} />;
    case "customerIntro":
      return (
        <p className="px-2 py-1 text-[9pt]">
          <Bdi>{block.text}</Bdi>
        </p>
      );
    case "customer":
      return (
        <>
          <SectionTitle>{t("customerDetails")}</SectionTitle>
          <CustomerBlock block={block} t={t} />
        </>
      );
    case "item":
      return <ItemBlock block={block} data={data} />;
    case "totals":
      return <TotalsBlock data={data} t={t} />;
    case "note":
      return (
        <p className="break-words px-2 py-1 text-[9pt]">
          <Bdi>{block.text}</Bdi>
        </p>
      );
    case "term":
      return <TermBlock block={block} />;
    case "approval":
      return <ApprovalBlock data={data} t={t} />;
    default:
      return null;
  }
}

function SectionHeading({ section, t }) {
  if (section === "items") return <ItemsHeader t={t} />;
  if (section === "terms")
    return <SectionTitle>{t("termsTitle")}</SectionTitle>;
  return <SectionTitle>{t("notes")}</SectionTitle>;
}

function PageContent({ blocks, data, t, measure = false }) {
  const children = [];
  const seenSections = new Set();

  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    if (measure && block.section && !seenSections.has(block.section)) {
      children.push(
        <SectionHeading
          key={`${block.id}-section`}
          section={block.section}
          t={t}
        />,
      );
      seenSections.add(block.section);
    }

    if (block.kind === "item") {
      if (measure) {
        children.push(
          <div key={block.id} data-measure-block className="py-0">
            <ItemBlock block={block} data={data} />
          </div>,
        );
      } else {
        const itemBlocks = [];
        while (blocks[index]?.kind === "item") {
          itemBlocks.push(blocks[index]);
          index += 1;
        }
        index -= 1;
        const sectionHeading = !seenSections.has("items");
        seenSections.add("items");
        children.push(
          <div key={block.id} role="table">
            {sectionHeading && <ItemsHeader t={t} />}
            <div role="rowgroup">
              {itemBlocks.map((itemBlock) => (
                <ItemBlock key={itemBlock.id} block={itemBlock} data={data} />
              ))}
            </div>
          </div>,
        );
      }
      continue;
    }

    if (!measure && block.section && !seenSections.has(block.section)) {
      children.push(
        <SectionHeading
          key={`${block.id}-section`}
          section={block.section}
          t={t}
        />,
      );
      seenSections.add(block.section);
    }

    children.push(
      <div key={block.id} data-measure-block={measure ? "" : undefined}>
        {renderBlock(block, data, t)}
      </div>,
    );
  }

  return <>{children}</>;
}

function MeasurementLayer({ blocks, data, t, measureRef }) {
  return (
    <div
      ref={measureRef}
      data-pagination-measure
      aria-hidden="true"
      className="pointer-events-none invisible absolute start-0 top-0 h-[1123px] w-[794px] overflow-hidden"
    >
      <div className="quotation-document-page relative box-border flex h-[1123px] w-[794px] flex-col overflow-hidden bg-white px-[53px] pt-[22px] pb-[78px] font-[Cairo,sans-serif] text-[#18384a]">
        <PageHeader data={data} t={t} />
        <div
          data-measure-content
          data-page-content
          className="h-[943px] flex-none overflow-hidden"
        >
          <PageContent blocks={blocks} data={data} t={t} measure />
        </div>
        <div className="absolute inset-x-[53px] bottom-[23px] h-[50px]" />
      </div>
      <div className="w-[688px]">
        <div data-measure-section="items">
          <ItemsHeader t={t} />
        </div>
        <div data-measure-section="notes">
          <SectionTitle>{t("notes")}</SectionTitle>
        </div>
        <div data-measure-section="terms">
          <SectionTitle>{t("termsTitle")}</SectionTitle>
        </div>
      </div>
    </div>
  );
}

export default function QuotationDocument({
  quotation,
  t,
  pageRefs,
  onPaginated,
  onDocumentLayout,
  preview = false,
}) {
  const data = useMemo(() => mapQuotation(quotation), [quotation]);
  const blocks = useMemo(() => createBlocks(data, t), [data, t]);
  const measureRef = useRef(null);
  const documentRef = useRef(null);
  const pages = usePagination({ blocks, measureRef, onPaginated });

  useLayoutEffect(() => {
    if (!onDocumentLayout || !documentRef.current) return;
    onDocumentLayout({
      width: documentRef.current.offsetWidth,
      height: documentRef.current.offsetHeight,
    });
  }, [onDocumentLayout, pages.length]);

  return (
    <div
      ref={documentRef}
      className="quotation-document flex w-[794px] flex-col bg-white font-[Cairo,sans-serif] text-[#18384a] [color-scheme:light]"
      lang={data.language}
      dir={data.language === "ar" ? "rtl" : "ltr"}
      data-page-count={pages.length}
    >
      <MeasurementLayer
        blocks={blocks}
        data={data}
        t={t}
        measureRef={measureRef}
      />
      {pages.map((pageBlocks, pageIndex) => (
        <section
          key={`${blocks[0]?.id || "quotation"}-${pageIndex}`}
          ref={(node) => {
            if (pageRefs) pageRefs.current[pageIndex] = node;
          }}
          className={`quotation-document-page relative box-border flex h-[1123px] w-[794px] flex-col overflow-hidden bg-white px-[53px] pt-[22px] pb-[78px] text-[#18384a] ${preview ? "mb-5 last:mb-0" : ""} ${pageIndex === pages.length - 1 ? "[break-after:auto]" : "[break-after:page]"}`}
        >
          <PageHeader data={data} t={t} />
          <div
            data-page-content
            className="h-[943px] flex-none overflow-hidden"
          >
            <PageContent blocks={pageBlocks} data={data} t={t} />
          </div>
          <PageFooter
            data={data}
            t={t}
            page={pageIndex + 1}
            total={pages.length}
          />
        </section>
      ))}
    </div>
  );
}
