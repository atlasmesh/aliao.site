import path from "node:path";

// The checked-in .assetsignore uses exclusion-only gitignore patterns. Match
// ancestors as well as files so excluding a directory also excludes its contents.
export const assetExclusionMatcher = (source) => {
  const patterns = source.split(/\r?\n/).map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => {
      if (line.startsWith("!")) throw new Error("Asset audit does not support .assetsignore negation rules");
      const pattern = line.replace(/^\/|\/$/g, "");
      return line.startsWith("/") || pattern.includes("/") ? pattern : `**/${pattern}`;
    });
  return (file) => {
    let candidate = file.replace(/^\//, "");
    while (candidate && candidate !== ".") {
      if (patterns.some((pattern) => path.posix.matchesGlob(candidate, pattern))) return true;
      candidate = path.posix.dirname(candidate);
    }
    return false;
  };
};
