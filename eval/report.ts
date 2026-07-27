import { readFileSync, writeFileSync } from "fs";

interface JudgeResult {
  key: string;
  score: boolean;
  comment: string;
}

interface EvalRow {
  id: string;
  question: string;
  answer?: string;

  groundedness: JudgeResult;
  helpfulness: JudgeResult;
  retrieval_relevance: JudgeResult;
}

const METRICS = [
  "groundedness",
  "helpfulness",
  "retrieval_relevance",
] as const;

function pct(n: number, d: number): string {
  return d === 0 ? "—" : `${Math.round((n / d) * 100)}%`;
}

function main() {
  const rows: EvalRow[] = JSON.parse(
    readFileSync(new URL("./evaluation-report.json", import.meta.url), "utf-8")
  );

  const total = rows.length;

  const passCounts = Object.fromEntries(
    METRICS.map((metric) => [
      metric,
      rows.filter((row) => row[metric].score).length,
    ])
  ) as Record<(typeof METRICS)[number], number>;

  const report: string[] = [];

  report.push("# RAG Quality Report");
  report.push("");
  report.push(`Generated: ${new Date().toLocaleString()}`);
  report.push("");
  report.push(`Total Questions Evaluated: **${total}**`);
  report.push("");

  report.push("## Summary");
  report.push("");
  report.push("| Metric | Pass | Total | Pass Rate |");
  report.push("|--------|-----:|------:|----------:|");

  for (const metric of METRICS) {
    report.push(
      `| ${metric} | ${passCounts[metric]} | ${total} | ${pct(
        passCounts[metric],
        total
      )} |`
    );
  }

  report.push("");

  const failures = rows.filter((row) =>
    METRICS.some((metric) => !row[metric].score)
  );

  if (failures.length > 0) {
    report.push(`## Failed Samples (${failures.length}/${total})`);
    report.push("");

    for (const row of failures) {
      report.push(`### ${row.id}`);
      report.push("");

      report.push(`**Question**`);
      report.push("");
      report.push(row.question);
      report.push("");

      if (row.answer) {
        report.push("**Answer**");
        report.push("");
        report.push(row.answer);
        report.push("");
      }

      for (const metric of METRICS) {
        report.push(
          `- **${metric}** : ${
            row[metric].score ? "✅ PASS" : "❌ FAIL"
          }`
        );

        if (row[metric].comment) {
          report.push(`  - ${row[metric].comment}`);
        }
      }

      report.push("");
    }
  } else {
    report.push("## Failed Samples");
    report.push("");
    report.push("🎉 All evaluation samples passed.");
    report.push("");
  }

  report.push("## Overall Conclusion");
  report.push("");

  if (
    passCounts.groundedness === total &&
    passCounts.helpfulness === total &&
    passCounts.retrieval_relevance === total
  ) {
    report.push(
      "The RAG pipeline performed well across all evaluated metrics. Answers were grounded in the retrieved context, helpful to the user, and the retrieval stage consistently returned relevant documents."
    );
  } else {
    report.push(
      "The RAG pipeline is functioning correctly, but some evaluation metrics failed. Review the failed samples above to identify retrieval or generation issues."
    );
  }

  const markdown = report.join("\n");

  writeFileSync("evaluation-report.md", markdown);

  console.log(markdown);

  console.log("\n--------------------------------");
  console.log("Report saved as evaluation-report.md");
  console.log("--------------------------------");
}

main();