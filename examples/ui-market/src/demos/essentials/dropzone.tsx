import { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { ImagePlus, X } from "lucide-react";
import { label, Panel } from "./shared";

export default function ImageDropzone() {
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState("");
  const [error, setError] = useState(false);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/png": [".png"], "image/jpeg": [".jpg", ".jpeg"] },
    multiple: false,
    maxSize: 2 * 1024 * 1024,
    onDrop: ([next], rejections) => {
      setError(rejections.length > 0);
      setPreview("");
      setFile(next);
    },
  });
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const prompt = label("选择或拖入图片", "Choose or drop an image");
  return (
    <Panel
      title={label("封面预览", "Cover preview")}
      aside={<span className="caption">{label("仅本地", "Local only")}</span>}
    >
      <div
        {...getRootProps({ role: "button", "aria-label": prompt })}
        data-drag={isDragActive}
        className="grid min-h-40 cursor-pointer justify-items-center content-center gap-2 overflow-hidden rounded-xl border-2 border-dashed border-(--line) bg-(--wash) p-3 hover:border-(--accent) data-[drag=true]:bg-(--tint)"
      >
        <input {...getInputProps()} />
        {file && preview ? (
          <img
            className="max-h-36 rounded-lg object-contain"
            alt={file.name}
            src={preview}
            onError={() => {
              setFile(undefined);
              setError(true);
            }}
          />
        ) : (
          <ImagePlus className="text-(--accent)" size={32} aria-hidden />
        )}
        <strong>
          {isDragActive ? label("松开以预览", "Drop to preview") : prompt}
        </strong>
        <span className="caption">PNG / JPEG · ≤ 2 MiB</span>
      </div>
      {error && (
        <p className="error" role="alert">
          {label(
            "请选择一张符合要求的图片。",
            "Choose one valid image within the size limit.",
          )}
        </p>
      )}
      {file && (
        <div className="flex items-center gap-2">
          <span className="mr-auto truncate" role="status">
            {file.name}
          </span>
          <button
            className="action"
            aria-label={label("移除图片", "Remove image")}
            onClick={() => setFile(undefined)}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </Panel>
  );
}
