import type { ReactNode } from "react";
import { useTheme } from "next-themes";
import { locale } from "../../archive/i18n";
import "./glass.css";

export const label = (zh: string, en: string) => (locale === "en" ? en : zh);
export const useTone = () =>
  useTheme().resolvedTheme === "dark" ? "dark" : "light";

export function Stage({
  children,
  scene = "",
  bitoflab = false,
}: {
  children: ReactNode;
  scene?: string;
  bitoflab?: boolean;
}) {
  const tone = useTone();
  return (
    <section
      data-localized
      data-theme={tone}
      className={`rg-stage ${scene} ${bitoflab ? "lg-theme-" + tone : ""}`}
    >
      {children}
    </section>
  );
}
