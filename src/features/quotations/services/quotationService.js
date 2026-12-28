import api from "@/services/api";

export async function searchQuotationEntities(kind, query) {
  return (await api.get(`/${kind}`, { params: { q: query } })).data.data;
}

export async function getQuotation(id) {
  return (await api.get(`/quotations/${id}`)).data.data;
}

export async function createQuotation(data) {
  return (await api.post("/quotations", data)).data.data;
}

export async function generateQuotationPdf(id, html) {
  return (await api.post(`/quotations/${id}/pdf`, { html })).data.data;
}

export async function updateQuotation(id, data) {
  return (await api.patch(`/quotations/${id}`, data)).data.data;
}

