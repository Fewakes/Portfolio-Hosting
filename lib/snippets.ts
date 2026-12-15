export type SnippetLang = "dax" | "sql" | "m" | "python";

export type Snippet = {
  id: string;
  label: string;
  file: string;
  lang: SnippetLang;
  purpose: string;
  code: string;
};

export const snippets: Snippet[] = [
  {
    id: "dax",
    label: "DAX",
    file: "measures.dax",
    lang: "dax",
    purpose: "Measures, time intelligence and calculation groups.",
    code: `-- Rolling 28-day revenue vs. the same window last year
Revenue R28 YoY % =
VAR _end   = MAX ( 'Date'[Date] )
VAR _cur   =
    CALCULATE ( [Revenue],
        DATESINPERIOD ( 'Date'[Date], _end, -28, DAY ) )
VAR _prior =
    CALCULATE ( [Revenue],
        DATESINPERIOD ( 'Date'[Date], EDATE ( _end, -12 ), -28, DAY ) )
RETURN
    DIVIDE ( _cur - _prior, _prior )`,
  },
  {
    id: "tsql",
    label: "T-SQL",
    file: "dim_customer_merge.sql",
    lang: "sql",
    purpose: "Warehousing, incremental loads and query tuning.",
    code: `-- Incremental upsert into the customer dimension
MERGE dw.DimCustomer AS tgt
USING stg.Customer AS src
    ON tgt.CustomerBK = src.CustomerBK
WHEN MATCHED AND tgt.RowHash <> src.RowHash THEN
    UPDATE SET tgt.Name      = src.Name,
               tgt.Segment   = src.Segment,
               tgt.RowHash   = src.RowHash,
               tgt.UpdatedAt = SYSUTCDATETIME()
WHEN NOT MATCHED BY TARGET THEN
    INSERT (CustomerBK, Name, Segment, RowHash, UpdatedAt)
    VALUES (src.CustomerBK, src.Name, src.Segment,
            src.RowHash, SYSUTCDATETIME());`,
  },
  {
    id: "m",
    label: "Power Query",
    file: "FactOrders.pq",
    lang: "m",
    purpose: "Shaping, query folding and incremental refresh.",
    code: `// Folds to the source: only the refresh window is queried
let
    Source  = Sql.Database("sql-prod", "Sales"),
    Orders  = Source{[Schema = "dbo", Item = "FactOrders"]}[Data],
    Window  = Table.SelectRows(Orders, each
                  [OrderDate] >= RangeStart and [OrderDate] < RangeEnd),
    Typed   = Table.TransformColumnTypes(Window,
                  {{"Amount", Currency.Type}, {"OrderDate", type datetime}})
in
    Typed`,
  },
  {
    id: "pyspark",
    label: "PySpark",
    file: "bronze_to_silver.py",
    lang: "python",
    purpose: "Lakehouse transformations in Fabric notebooks.",
    code: `# Bronze -> Silver: dedupe, conform types, write Delta
from pyspark.sql import functions as F

silver = (
    spark.read.table("bronze_orders")
         .dropDuplicates(["order_id"])
         .withColumn("order_date", F.to_date("order_ts"))
         .withColumn("amount", F.col("amount").cast("decimal(18,2)"))
         .filter(F.col("order_id").isNotNull())
)

silver.write.mode("overwrite").format("delta").saveAsTable("silver_orders")`,
  },
  {
    id: "dmv",
    label: "DMV",
    file: "vertipaq_check.sql",
    lang: "sql",
    purpose: "Model diagnostics: what is eating the memory?",
    code: `-- Which columns are eating the model's memory?
SELECT TOP 10
       DIMENSION_NAME,
       ATTRIBUTE_NAME,
       DICTIONARY_SIZE
FROM   $SYSTEM.DISCOVER_STORAGE_TABLE_COLUMNS
WHERE  COLUMN_TYPE = 'BASIC_DATA'
ORDER BY DICTIONARY_SIZE DESC`,
  },
];

// ── Tiny syntax highlighter (no dependencies) ───────────────────────────────

export type Token = { text: string; cls: string };

const KEYWORDS: Record<SnippetLang, string[]> = {
  dax: ["VAR", "RETURN", "EVALUATE", "DEFINE", "MEASURE", "ORDER", "BY", "ASC", "DESC", "IN", "NOT", "AND", "OR", "TRUE", "FALSE", "DAY", "MONTH", "QUARTER", "YEAR"],
  sql: ["SELECT", "TOP", "FROM", "WHERE", "ORDER", "BY", "DESC", "ASC", "MERGE", "USING", "ON", "WHEN", "MATCHED", "NOT", "THEN", "UPDATE", "SET", "INSERT", "VALUES", "AND", "OR", "AS", "TARGET", "INTO", "JOIN", "GROUP", "NULL", "IS"],
  m: ["let", "in", "each", "type", "and", "or", "not", "if", "then", "else", "true", "false", "null", "datetime", "date", "number", "text"],
  python: ["from", "import", "as", "def", "return", "if", "else", "elif", "for", "in", "not", "and", "or", "None", "True", "False", "with", "lambda", "class"],
};

const COMMENT: Record<SnippetLang, string> = {
  dax: "(?:--|//)[^\\n]*",
  sql: "--[^\\n]*",
  m: "//[^\\n]*",
  python: "#[^\\n]*",
};

function buildPattern(lang: SnippetLang) {
  return new RegExp(
    [
      `(${COMMENT[lang]})`, // 1 comment
      `("(?:[^"\\\\]|\\\\.)*")`, // 2 double-quoted string
      `('(?:[^'\\\\]|\\\\.)*')`, // 3 single-quoted string / DAX table
      `(\\[[^\\]\\n"]*\\])`, // 4 [Column]
      `(\\b\\d+(?:\\.\\d+)?\\b)`, // 5 number
      `([A-Za-z_$][\\w.$]*)`, // 6 identifier
      `(\\s+)`, // 7 whitespace
      `([^\\sA-Za-z_\\d])`, // 8 punctuation
    ].join("|"),
    "g"
  );
}

export function highlightLine(line: string, lang: SnippetLang): Token[] {
  const tokens: Token[] = [];
  const keywords = KEYWORDS[lang];
  const caseSensitive = lang === "m" || lang === "python";
  const re = buildPattern(lang);
  let match: RegExpExecArray | null;

  while ((match = re.exec(line)) !== null) {
    const [text, comment, dq, sq, column, num, ident, ws] = match;
    if (comment) tokens.push({ text, cls: "tok-comment" });
    else if (dq) tokens.push({ text, cls: "tok-string" });
    else if (sq) tokens.push({ text, cls: lang === "dax" ? "tok-table" : "tok-string" });
    else if (column) tokens.push({ text, cls: "tok-column" });
    else if (num) tokens.push({ text, cls: "tok-number" });
    else if (ident) {
      const word = caseSensitive ? ident : ident.toUpperCase();
      const isKeyword = keywords.indexOf(word) !== -1;
      const rest = line.slice(re.lastIndex);
      const isCall = /^\s*\(/.test(rest);
      tokens.push({
        text,
        cls: isKeyword ? "tok-keyword" : isCall ? "tok-fn" : "tok-ident",
      });
    } else if (ws) tokens.push({ text, cls: "" });
    else tokens.push({ text, cls: "tok-punct" });
  }

  return tokens;
}
