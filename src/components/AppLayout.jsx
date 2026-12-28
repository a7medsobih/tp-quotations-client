import { useTranslation } from "react-i18next";
import { useTheme } from "next-themes";
import { Languages, LogOut, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCurrentUser, useLogout } from "@/features/auth/hooks/useAuth";
import QuotationEditor from "@/pages/QuotationEditor";

export default function AppLayout() {
  const { t, i18n } = useTranslation(["dashboard", "common", "quotation"]);
  const { setTheme, resolvedTheme } = useTheme();
  const { data: user } = useCurrentUser();
  const logout = useLogout();

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Technopneumatic
            </p>
            <h1 className="text-lg font-semibold">{t("title")}</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {user?.email}
            </span>
            <Button
              variant="outline"
              size="icon"
              aria-label={t("language", { ns: "common" })}
              onClick={() =>
                i18n.changeLanguage(
                  i18n.language.startsWith("ar") ? "en" : "ar",
                )
              }
            >
              <Languages />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label={t("theme", { ns: "common" })}
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              {resolvedTheme === "dark" ? <Sun /> : <Moon />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              disabled={logout.isPending}
              aria-label={t("logout", { ns: "common" })}
              onClick={() => logout.mutate()}
            >
              <LogOut />
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-8xl px-4 py-2 ">
        <QuotationEditor />
      </main>
    </div>
  );
}
