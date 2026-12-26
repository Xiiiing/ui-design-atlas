import { useForm } from "react-hook-form";
import { useState } from "react";
import { label, Panel } from "./shared";

type Draft = { name: string; email: string };
export default function InviteForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<Draft>({ mode: "onBlur" });
  const [saved, setSaved] = useState("");
  return (
    <Panel title={label("邀请成员", "Invite a teammate")}>
      <form
        className="grid gap-3"
        noValidate
        onChange={() => setSaved("")}
        onSubmit={handleSubmit(({ name }) => {
          setSaved(name.trim());
          reset();
        })}
      >
        <label className="grid gap-1">
          {label("姓名", "Name")}
          <input
            className="field"
            placeholder="Lin"
            autoComplete="off"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
            {...register("name", {
              validate: (value) =>
                !!value.trim() || label("请填写姓名。", "Enter a name."),
            })}
          />
        </label>
        {errors.name && (
          <p id="name-error" className="error" role="alert">
            {errors.name.message}
          </p>
        )}
        <label className="grid gap-1">
          {label("工作邮箱", "Work email")}
          <input
            className="field"
            type="email"
            autoComplete="off"
            placeholder="lin@example.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...register("email", {
              required: label("请填写邮箱。", "Enter an email."),
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: label("请检查邮箱格式。", "Check the email format."),
              },
            })}
          />
        </label>
        {errors.email && (
          <p id="email-error" className="error" role="alert">
            {errors.email.message}
          </p>
        )}
        <button className="action primary" type="submit">
          {label("检查邀请", "Check invitation")}
        </button>
        <p role="status" className="caption wrap-anywhere">
          {saved
            ? label(
                saved + " 的邀请已通过校验，未发送。",
                "Invitation for " + saved + " checked. Nothing sent.",
              )
            : label(
                "仅本地校验，不会发送邮件。",
                "Local validation only. No email is sent.",
              )}
        </p>
      </form>
    </Panel>
  );
}
