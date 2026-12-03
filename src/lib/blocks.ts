import { basisLabel, type Block } from "./types";

/** Markdown export for any document. Used by download and copy. */
export function blocksToMarkdown(title: string, blocks: Block[]): string {
  const out: string[] = [`# ${title}`, ""];
  for (const b of blocks) {
    switch (b.kind) {
      case "heading":
        out.push(`## ${b.text}`, "");
        break;
      case "paragraph":
        out.push(b.label ? `**${b.label}**  ` : "", b.text, "");
        break;
      case "markdown":
        out.push(b.text, "");
        break;
      case "list":
        if (b.title) out.push(`**${b.title}**`, "");
        b.items.forEach((it, i) => out.push(`${b.ordered ? `${i + 1}.` : "-"} ${it}`));
        out.push("");
        break;
      case "facts":
        if (b.title) out.push(`**${b.title}**`, "");
        b.items.forEach((f) => out.push(`- **${f.label}:** ${f.value}${f.basis ? ` _(${basisLabel[f.basis]})_` : ""}`));
        out.push("");
        break;
      case "table":
        if (b.title) out.push(`**${b.title}**`, "");
        out.push(`| ${b.columns.join(" | ")} |`, `| ${b.columns.map(() => "---").join(" | ")} |`);
        b.rows.forEach((r) => out.push(`| ${r.map((c) => c.replace(/\|/g, "/").replace(/\n/g, " ")).join(" | ")} |`));
        out.push("");
        break;
      case "swot":
        out.push("**Güçlü yönler**", ...b.strengths.map((x) => `- ${x}`), "");
        out.push("**Zayıf yönler**", ...b.weaknesses.map((x) => `- ${x}`), "");
        out.push("**Fırsatlar**", ...b.opportunities.map((x) => `- ${x}`), "");
        out.push("**Tehditler**", ...b.threats.map((x) => `- ${x}`), "");
        break;
      case "palette":
        b.colors.forEach((c) => out.push(`- ${c.name} \`${c.hex}\` — ${c.usage}`));
        out.push("");
        break;
      case "cards":
        if (b.title) out.push(`**${b.title}**`, "");
        b.items.forEach((c) => {
          out.push(`### ${c.title}${c.subtitle ? ` — ${c.subtitle}` : ""}`, c.body);
          if (c.meta?.length) out.push(c.meta.map((m) => `- ${m}`).join("\n"));
          out.push("");
        });
        break;
      case "note":
        out.push(`> ${b.text}`, "");
        break;
      case "sources":
        out.push("**Kaynaklar**", ...b.items.map((s) => `- [${s.title}](${s.url})`), "");
        break;
    }
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

/** Minimal markdown → blocks for text the partner saves as a document. */
export function markdownToBlocks(md: string): Block[] {
  return [{ kind: "markdown", text: md.trim() }];
}
