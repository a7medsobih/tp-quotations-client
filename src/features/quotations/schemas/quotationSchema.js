import { z } from "zod";
const schema = z.object({
  customerId: z.string().optional(),
  companyNameAr: z.string().optional(),
  companyNameEn: z.string().optional(),
  contactName: z.string().optional(),
  phone: z.string().optional(),
  issueDate: z.string().min(1),
  validUntil: z.string().min(1),
  currency: z.string().length(3),
  items: z
    .array(
      z.object({
        productId: z.string().optional(),
        nameAr: z.string().optional(),
        nameEn: z.string().optional(),
        manufacturer: z.string().min(1),
        quantity: z.coerce.number().int().positive(),
        unit: z.string().min(1),
        unitPrice: z.coerce.number().nonnegative(),
      }).refine((item) => item.productId || item.nameAr?.trim() || item.nameEn?.trim(), { path: ["nameAr"], message: "required" }),
    )
    .min(1),
  deliveryPeriod: z.string(),
  deliveryLocation: z.string(),
  warranty: z.string(),
  commercialTerms: z.string(),
  customTerms: z.array(z.object({ label: z.string(), value: z.string() })),
  notes: z.string(),
}).refine((data) => data.customerId || data.companyNameAr?.trim() || data.companyNameEn?.trim(), { path: ["companyNameAr"], message: "required" })
  .refine((data) => data.validUntil >= data.issueDate, { path: ["validUntil"], message: "invalidDateRange" });
const defaultTerms = [
  { key: "deliveryPeriod", value: "defaultDeliveryPeriod" },
  { key: "deliveryLocation", value: "defaultDeliveryLocation" },
  { key: "warranty", value: "defaultWarranty" },
  { key: "commercialTerms", value: "defaultCommercialTerms" },
];
const today = () => new Date().toISOString().slice(0, 10);
const after7 = () =>
  new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
export { schema, defaultTerms, today, after7 };
