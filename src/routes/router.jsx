import { createBrowserRouter } from "react-router-dom";

import AppLayout from "@/components/AppLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import LoginPage from "@/pages/LoginPage";
import QuotationDocumentPreview from "@/pages/dev/QuotationDocumentPreview";
import QuotationEditor from "@/pages/quotations/QuotationEditor";
import RouteError from "./RouteError";

const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    children: [
      { path: "/login", element: <LoginPage /> },
      {
        path: "/quotation-template-preview",
        element: <QuotationDocumentPreview />,
      },
      { path: "/quotations/new", element: <QuotationEditor /> },
      { path: "/quotations/:id/edit", element: <QuotationEditor /> },
      {
        element: <ProtectedRoute />,
        children: [{ path: "/", element: <AppLayout /> }],
      },
    ],
  },
]);

export default router;
