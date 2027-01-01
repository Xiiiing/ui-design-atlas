import { useState } from "react";
import { Disclosure } from "liquent";
import { Folder, FileText } from "lucide-react";
import { Scene, label } from "./ios";

export default function Folders() {
  const [active, setActive] = useState(0);
  const folders = [
    [
      label("在我的手机上", "On My Phone"),
      label("旅行计划", "Trip plan"),
      label("装箱清单", "Packing list"),
    ],
    [
      label("共享文件", "Shared"),
      label("行程表", "Itinerary"),
      label("海报初稿", "Poster draft"),
    ],
  ];
  return (
    <Scene name="folders">
      <div className="rg-panel">
        {folders.map(([folder, ...files], i) => (
          <Disclosure
            key={folder}
            label={
              <span>
                <Folder size={20} />
                {folder}
              </span>
            }
            open={active === i}
            onOpenChange={(open) => setActive(open ? i : -1)}
          >
            {files.map((file) => (
              <span key={file}>
                <FileText size={17} />
                {file}
              </span>
            ))}
          </Disclosure>
        ))}
      </div>
    </Scene>
  );
}
