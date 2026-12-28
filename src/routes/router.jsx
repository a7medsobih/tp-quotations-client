import { createBrowserRouter } from "react-router-dom";

import AppLayout from "@/components/AppLayout";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import LoginPage from "@/features/auth/pages/LoginPage";
import QuotationEditor from "@/pages/QuotationEditor";
import RouteError from "./RouteError";

const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    children: [
      { path: "/login", element: <LoginPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/", element: <AppLayout /> },
          { path: "/quotations/new", element: <QuotationEditor /> },
          { path: "/quotations/:id/edit", element: <QuotationEditor /> },
        ],
      },
    ],
  },
]);

export default router;
