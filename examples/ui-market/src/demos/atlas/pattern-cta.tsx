import { useState } from "react";
import { locale } from "../../archive/i18n";
import "./patterns.css";

export default function SubscriptionCTA() {
  const zh = locale !== "en";
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  return (
    <section
      className="atlas-pattern atlas-pattern-cta"
      aria-labelledby="subscription-heading"
    >
      <h1 id="subscription-heading">
        {zh ? "每周一封设计通讯" : "A weekly design letter"}
      </h1>
      <p>
        {zh
          ? "用一杯咖啡的时间，看三个值得研究的界面。"
          : "Three interfaces to study over a cup of coffee."}
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        <label htmlFor="subscription-email">{zh ? "邮箱" : "Email"}</label>
        <div className="atlas-pattern-form">
          <input
            id="subscription-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            placeholder="you@example.com"
            onChange={(event) => {
              setEmail(event.target.value);
              setSubmitted(false);
            }}
          />
          <button type="submit">{zh ? "订阅" : "Subscribe"}</button>
        </div>
      </form>
      <p className="atlas-pattern-status" role="status">
        {submitted
          ? zh
            ? "演示订阅成功。"
            : "Demo subscription confirmed."
          : zh
            ? "仅供演示，不发送邮件。"
            : "Demo only. No email is sent."}
      </p>
    </section>
  );
}
