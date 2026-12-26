import type { PropsWithChildren, ReactNode } from "react";
import { locale } from "../../archive/i18n";
import "./essentials.css";

export const label = (zh: string, en: string) => (locale === "en" ? en : zh);

export function Panel({
  title,
  aside,
  children,
}: PropsWithChildren<{
  title: string;
  aside?: ReactNode;
}>) {
  return (
    <section data-localized className="essential" aria-label={title}>
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-lg leading-tight font-semibold tracking-tight">
          {title}
        </h1>
        {aside}
      </header>
      {children}
    </section>
  );
}
