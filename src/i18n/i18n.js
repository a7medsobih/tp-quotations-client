import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import HttpApi from "i18next-http-backend";
import { initReactI18next } from "react-i18next";

i18n
  .use(initReactI18next)
  .use(LanguageDetector)
  .use(HttpApi)
  .init({
    lng: "ar",
    fallbackLng: "ar",
    supportedLngs: ["ar", "en"],
    ns: ["translation", "auth", "common", "dashboard", "errors", "quotation"],
    defaultNS: "translation",
    detection: { order: ["localStorage", "htmlTag", "navigator"], caches: ["localStorage"] },
    backend: { loadPath: "/locales/{{lng}}/{{ns}}.json" },
    interpolation: { escapeValue: false },
  });

export default i18n;
