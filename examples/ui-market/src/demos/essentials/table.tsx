import {
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { label, Panel } from "./shared";

const data = [
  { name: "Atlas", files: 18 },
  { name: "Atlas Pro", files: 42 },
  { name: "Kite", files: 7 },
  { name: "Cove", files: 29 },
  { name: "Wave", files: 36 },
  { name: "North", files: 11 },
];
const features = tableFeatures({
  columnFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  filterFns: { includesString: filterFn_includesString },
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
});
const columns = [{ accessorKey: "name" }, { accessorKey: "files" }];

export default function ProjectTable() {
  const table = useTable({
    features,
    columns,
    data,
    initialState: { pagination: { pageIndex: 0, pageSize: 3 } },
  });
  const names = table.getColumn("name");
  const pages = table.getPageCount();
  const { pageIndex } = table.state.pagination;
  return (
    <Panel title={label("项目文件", "Project files")}>
      <input
        className="field"
        type="search"
        aria-label={label("筛选项目", "Filter projects")}
        placeholder={label("按名称筛选…", "Filter by name…")}
        value={String(names?.getFilterValue() ?? "")}
        onChange={(event) => {
          names?.setFilterValue(event.target.value);
          table.setPageIndex(0);
        }}
      />
      <table className="w-full text-left tabular-nums">
        <thead>
          <tr>
            {table.getAllLeafColumns().map((col) => {
              const order = col.getIsSorted();
              const Icon =
                order === "asc"
                  ? ArrowUp
                  : order === "desc"
                    ? ArrowDown
                    : ArrowUpDown;
              return (
                <th
                  key={col.id}
                  className="bg-(--wash) px-2 last:text-right"
                  aria-sort={
                    order === "asc"
                      ? "ascending"
                      : order === "desc"
                        ? "descending"
                        : "none"
                  }
                >
                  <button
                    className="inline-flex min-h-10 items-center gap-1"
                    onClick={col.getToggleSortingHandler()}
                  >
                    {col.id === "name"
                      ? label("项目", "Project")
                      : label("文件数", "Files")}
                    <Icon size={15} aria-hidden />
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="border-b border-(--line)">
              {row.getAllCells().map((cell) => (
                <td key={cell.id} className="p-2 last:text-right">
                  {String(cell.getValue())}
                </td>
              ))}
            </tr>
          ))}
          {!pages && (
            <tr>
              <td className="py-5 text-center" colSpan={2}>
                {label("没有匹配的项目", "No matching projects")}
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <div className="flex items-center gap-2">
        <output className="caption mr-auto">
          {label("页码", "Page")} {pages ? pageIndex + 1 : 0} / {pages}
        </output>
        <button
          className="action"
          aria-label={label("上一页", "Previous page")}
          disabled={!table.getCanPreviousPage()}
          onClick={() => table.previousPage()}
        >
          <ChevronLeft size={16} />
        </button>
        <button
          className="action"
          aria-label={label("下一页", "Next page")}
          disabled={!table.getCanNextPage()}
          onClick={() => table.nextPage()}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </Panel>
  );
}
