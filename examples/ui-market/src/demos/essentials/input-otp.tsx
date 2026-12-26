import { OTPInput, REGEXP_ONLY_DIGITS } from "input-otp";
import { useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { label, Panel } from "./shared";

export default function VerificationCode() {
  const [code, setCode] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const title = label("六位验证码", "Six-digit code");
  return (
    <Panel
      title={title}
      aside={
        <button
          type="button"
          className="action"
          aria-label={label("重新输入", "Start over")}
          onClick={() => {
            setCode("");
            input.current?.focus();
          }}
        >
          <RotateCcw size={16} aria-hidden />
        </button>
      }
    >
      <OTPInput
        ref={input}
        value={code}
        onChange={setCode}
        aria-label={title}
        aria-describedby="status"
        inputMode="numeric"
        autoComplete="off"
        maxLength={6}
        pattern={REGEXP_ONLY_DIGITS}
        pasteTransformer={(text) => text.replace(/[^0-9]/g, "")}
        containerClassName="w-full justify-center"
        render={({ slots }) => (
          <div aria-hidden className="flex w-full items-center gap-[1.5%]">
            {slots.map(({ isActive, char, hasFakeCaret }, index) => (
              <span
                key={index}
                data-active={isActive}
                className="grid min-w-0 flex-1 aspect-[4/5] place-items-center rounded-lg border border-(--line) bg-(--wash) text-xl font-semibold tabular-nums data-[active=true]:border-(--accent) data-[active=true]:bg-(--tint) nth-4:ml-[3%]"
              >
                {char ||
                  (hasFakeCaret ? (
                    <span className="h-5 w-px animate-pulse bg-(--accent)" />
                  ) : (
                    <span className="size-1.5 rounded-full bg-(--line)" />
                  ))}
              </span>
            ))}
          </div>
        )}
      />
      <p id="status" role="status" className="caption">
        {code.length === 6
          ? label(
              "六位已填完，仅本地演示。",
              "All six digits filled. Local demo only.",
            )
          : label(
              "输入或粘贴 6 位示例数字。",
              "Type or paste six sample digits.",
            )}
      </p>
    </Panel>
  );
}
