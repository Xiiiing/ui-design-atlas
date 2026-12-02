import { locale } from "../../archive/i18n";
import "./patterns.css";

export default function ResourceFooter() {
  const zh = locale !== "en";
  const groups = [
    {
      label: zh ? "浏览" : "Explore",
      links: [
        ["library", zh ? "组件库" : "Components"],
        ["designs", zh ? "界面设计" : "Interfaces"],
      ],
    },
    {
      label: zh ? "复用" : "Reuse",
      links: [
        ["prompts", zh ? "提示词" : "Prompts"],
        ["favorites", zh ? "我的收藏" : "Saved resources"],
      ],
    },
  ];
  return (
    <footer className="atlas-pattern atlas-pattern-footer">
      <strong>UI Design Atlas</strong>
      <nav aria-label={zh ? "页脚导航" : "Footer navigation"}>
        {groups.map(({ label, links }) => (
          <details key={label} open>
            <summary>{label}</summary>
            <ul>
              {links.map(([route, name]) => (
                <li key={route}>
                  <a
                    href={`../../index.html#${route}?lang=${locale}`}
                    target="_blank"
                    rel="noopener"
                  >
                    {name} <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </nav>
    </footer>
  );
}
