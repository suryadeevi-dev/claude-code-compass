// Tier 1 secrets scanner — no external dependencies.
// Patterns sourced from documented threat model in SECURITY_MODEL.md.

export interface SecretMatch {
  line: number;
  type: string;
  redacted: string;
  raw: string;
}

interface Pattern {
  name: string;
  regex: RegExp;
}

const PATTERNS: Pattern[] = [
  // AWS
  { name: "AWS Access Key ID", regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "AWS Secret Access Key", regex: /(?:aws[_-]?secret[_-]?access[_-]?key|aws_secret)\s*[=:]\s*["']?[A-Za-z0-9/+]{40}["']?/i },
  // GCP
  { name: "GCP Service Account Key", regex: /"type"\s*:\s*"service_account"/ },
  { name: "GCP API Key", regex: /AIza[0-9A-Za-z_-]{35}/ },
  // JWT
  { name: "JWT Token", regex: /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/ },
  // Generic secrets
  { name: "Generic Secret", regex: /(?:secret|password|passwd|pwd|token|api[_-]?key)\s*[=:]\s*["']?[A-Za-z0-9_\-./+]{8,}["']?/i },
  // Connection strings with embedded credentials
  { name: "Connection String with Password", regex: /[a-zA-Z]+:\/\/[^:@\s]+:[^@\s]+@[^\s]/ },
  // Private keys
  { name: "Private Key Header", regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/ },
  // GitHub tokens
  { name: "GitHub Token", regex: /gh[ps]_[A-Za-z0-9]{36,}/ },
  // Slack tokens
  { name: "Slack Token", regex: /xox[baprs]-[0-9A-Za-z]{10,}/ },
];

function redact(raw: string): string {
  if (raw.length <= 8) return "****";
  return raw.slice(0, 4) + "****" + raw.slice(-4);
}

export function scanText(content: string): SecretMatch[] {
  const matches: SecretMatch[] = [];
  const lines = content.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const pattern of PATTERNS) {
      const match = pattern.regex.exec(line);
      if (match) {
        matches.push({
          line: i + 1,
          type: pattern.name,
          redacted: redact(match[0]),
          raw: match[0],
        });
      }
    }
  }

  return matches;
}

export function scanFile(filePath: string): SecretMatch[] {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const fs = require("fs") as typeof import("fs");
  const content = fs.readFileSync(filePath, "utf-8");
  return scanText(content);
}

export function hasSecrets(content: string): boolean {
  return scanText(content).length > 0;
}
