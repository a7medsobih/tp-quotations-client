import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Languages, LoaderCircle, Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCurrentUser, useLogin } from "@/hooks/useAuth";

export default function LoginPage() {
  const { t, i18n } = useTranslation();
  const { setTheme, resolvedTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = useCurrentUser();
  const auth = useLogin();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validation, setValidation] = useState("");

  if (currentUser.data) return <Navigate to="/" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setValidation("");
    if (!identifier.trim() || !password) {
      setValidation(t("auth.invalidForm"));
      return;
    }
    try {
      await auth.mutateAsync({ email: identifier.trim(), password });
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch {
      toast.error(t("auth.loginFailed"));
    }
  };

  return (
    <main className="relative grid min-h-screen place-items-center bg-muted/40 p-4">
      <div className="absolute end-4 top-4 flex gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label={t("common.language")}
          onClick={() =>
            i18n.changeLanguage(i18n.language.startsWith("ar") ? "en" : "ar")
          }
        >
          <Languages />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label={t("common.theme")}
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          {resolvedTheme === "dark" ? <Sun /> : <Moon />}
        </Button>
      </div>
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground">
            <span className="text-lg font-bold">TP</span>
          </div>
          <CardTitle className="text-2xl">{t("auth.title")}</CardTitle>
          <CardDescription>{t("auth.subtitle")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={submit} noValidate>
            <div className="space-y-2">
              <Label htmlFor="email">{t("auth.email")}</Label>
              <Input
                id="email"
                type="text"
                autoComplete="username"
                autoFocus
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                aria-invalid={Boolean(validation)}
                disabled={auth.isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t("auth.password")}</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="pe-11"
                  aria-invalid={Boolean(validation)}
                  disabled={auth.isPending}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute end-0 top-0"
                  aria-label={
                    showPassword
                      ? t("auth.hidePassword")
                      : t("auth.showPassword")
                  }
                  onClick={() => setShowPassword((shown) => !shown)}
                  disabled={auth.isPending}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
            {validation && (
              <p role="alert" className="text-sm text-destructive">
                {validation}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={auth.isPending}>
              {auth.isPending && (
                <LoaderCircle className="size-4 animate-spin" />
              )}
              {auth.isPending ? t("auth.signingIn") : t("auth.signIn")}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
