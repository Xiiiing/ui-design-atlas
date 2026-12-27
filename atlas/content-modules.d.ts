declare module "*guidance.json?registry" {
  const records: Array<
    Pick<import("./guidance-types").Guidance, "id" | "name" | "related">
  >;
  export default records;
}
declare module "*tools.json?registry" {
  const records: Array<{ id: string }>;
  export default records;
}
declare module "*sources.json?registry" {
  const records: Record<string, import("./types").Source>;
  export default records;
}
declare module "*libraries.json?registry" {
  const records: Record<string, Pick<import("./types").Library, "id" | "name" | "aliases">>;
  export default records;
}
declare module "*discovery.json?registry" {
  const records: typeof import("../content/discovery.json");
  export default records;
}
