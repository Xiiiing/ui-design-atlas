import { locale } from "../../archive/i18n";
import "./glass.css";

export const label = (zh: string, en: string) => (locale === "en" ? en : zh);
