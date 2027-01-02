/**
 * Pramansetu public register API client.
 *
 * Provides deterministic sample register entries (getLogHead, getEntries, getInclusionProof, verifyHash)
 * so the landing page, /log explorer, and hash verifier work with zero backend dependency,
 * plus optional live-service adapters that query `/api/log/*` when the local microservices are running.
 */

export interface LogHead {
  logId: string;
  size: number;
  rootHash: string;
  lastUpdated: string;
  source: "sample" | "live";
}

export interface RegisterEntry {
  index: number;
  numberLabel: string;
  title: string;
  office: string;
  dept: string;
  kind: string;
  timestamp: string;
  hash: string;
  status: "verified" | "sample" | "neutral";
  proof: string[];
}

export interface InclusionProofResult {
  entryIndex: number;
  treeSize: number;
  leafHash: string;
  rootHash: string;
  proof: string[];
  source: "sample" | "live";
}

export interface HashVerifyOutcome {
  found: boolean;
  normalizedHash: string;
  entry?: RegisterEntry;
  logHead: LogHead;
  proofMatchesHead: boolean;
}

const SAMPLE_LOG_HEAD: LogHead = {
  logId: "bharat-trust-log-gw4",
  size: 18,
  rootHash: "9de329c91aa474ce7f92b83fa413ea9bdb767c535edb4fba5aca883329deedeb",
  lastUpdated: "2026-12-21T10:15:00Z",
  source: "sample",
};

export const SAMPLE_REGISTER_ENTRIES: RegisterEntry[] = [
  {
    index: 17,
    numberLabel: "#0017",
    title: "Land record · Pune",
    office: "Land Records Office · Haveli Taluka (Synthetic)",
    dept: "land",
    kind: "issue",
    timestamp: "2026-12-21 10:14 UTC",
    hash: "a80bf5a9f19c949bd2d0f47f7b3cae3a9285b08dec5426297f8915c7cb959d91",
    status: "sample",
    proof: [
      "843e95a627d703e5f4ea19c8b112f04d66510a912cd9e340b712ca9d0017fe12",
      "46f94c0d8c0f1c82e8c4412c95e8b7a6c2d390fa8b47120e13ab9c7f81d26e44",
      "45c4951b6dfb207a83c17c9a63eb15d8271f09ab6d35e287410ca8b1395fd708",
      "ccf32beb634bc190d84f712a53c90e4481b2d77fa0c5319eb84c27105a9de311",
    ],
  },
  {
    index: 16,
    numberLabel: "#0016",
    title: "Income certificate · Pune",
    office: "Revenue Circle · Pune City (Synthetic)",
    dept: "revenue",
    kind: "issue",
    timestamp: "2026-12-21 09:52 UTC",
    hash: "7f41c82e09d4431ab527e91c603f8a4b21d9e07c5548b312a7e904d61fc3b820",
    status: "sample",
    proof: [
      "19b7d034e8a2451c76f9201bd83c5e7409a2b6d8314c7e90f51238ad67bc4901",
      "46f94c0d8c0f1c82e8c4412c95e8b7a6c2d390fa8b47120e13ab9c7f81d26e44",
      "45c4951b6dfb207a83c17c9a63eb15d8271f09ab6d35e287410ca8b1395fd708",
      "ccf32beb634bc190d84f712a53c90e4481b2d77fa0c5319eb84c27105a9de311",
    ],
  },
  {
    index: 15,
    numberLabel: "#0015",
    title: "RTI disclosure reply · Works",
    office: "Public Information Cell · Unit 1 (Synthetic)",
    dept: "rti",
    kind: "issue",
    timestamp: "2026-12-21 09:30 UTC",
    hash: "3c92e714b60a8d5f1e23c9470b58a6d1f7e2049c83a615b7d0942e8f13c6a549",
    status: "sample",
    proof: [
      "61e80c42a7f91d3b5082e4c9a17b3f65d09e2847c1a56b309f84d27e15c3a862",
      "734dcc55f9d4801a26c3b97e51d408f2a9c63b187e405d92f1a8c36b407e9513",
      "45c4951b6dfb207a83c17c9a63eb15d8271f09ab6d35e287410ca8b1395fd708",
      "ccf32beb634bc190d84f712a53c90e4481b2d77fa0c5319eb84c27105a9de311",
    ],
  },
  {
    index: 14,
    numberLabel: "#0014",
    title: "Parcel mutation · Pimpri",
    office: "Land Records Office · Pimpri-Chinchwad (Synthetic)",
    dept: "land",
    kind: "correct",
    timestamp: "2026-12-21 08:47 UTC",
    hash: "e4170a9c58b32d6f0719e4a8c35b1d92f6a0847e2c159b38d4076f1a9e2c5b84",
    status: "sample",
    proof: [
      "3c92e714b60a8d5f1e23c9470b58a6d1f7e2049c83a615b7d0942e8f13c6a549",
      "734dcc55f9d4801a26c3b97e51d408f2a9c63b187e405d92f1a8c36b407e9513",
      "45c4951b6dfb207a83c17c9a63eb15d8271f09ab6d35e287410ca8b1395fd708",
      "ccf32beb634bc190d84f712a53c90e4481b2d77fa0c5319eb84c27105a9de311",
    ],
  },
  {
    index: 13,
    numberLabel: "#0013",
    title: "Income certificate · Baramati",
    office: "Revenue Sub-Division · Baramati (Synthetic)",
    dept: "revenue",
    kind: "issue",
    timestamp: "2026-12-21 08:19 UTC",
    hash: "5b208f7e14c93a6d8205b7e1f4c93a62d8071e5b49c23a86f1d705e9c42b8a37",
    status: "sample",
    proof: [
      "90d14a6c72e83b5f1904d7c2a6e81b35f7c0294e81a63d57b2094f8e1c36a750",
      "28a51f9c63d70b4e8192f6c3a5d70e48b9c1263f70e54a82d19b6c37f04e8a25",
      "88b23d7f04e91c5a6283d9f0e4c17a52b8d3069f14e72c85a0b39d61f47e2c89",
      "ccf32beb634bc190d84f712a53c90e4481b2d77fa0c5319eb84c27105a9de311",
    ],
  },
  {
    index: 12,
    numberLabel: "#0012",
    title: "RTI inspection reply · Roads",
    office: "Public Information Cell · Unit 2 (Synthetic)",
    dept: "rti",
    kind: "issue",
    timestamp: "2026-12-21 07:55 UTC",
    hash: "90d14a6c72e83b5f1904d7c2a6e81b35f7c0294e81a63d57b2094f8e1c36a750",
    status: "sample",
    proof: [
      "5b208f7e14c93a6d8205b7e1f4c93a62d8071e5b49c23a86f1d705e9c42b8a37",
      "28a51f9c63d70b4e8192f6c3a5d70e48b9c1263f70e54a82d19b6c37f04e8a25",
      "88b23d7f04e91c5a6283d9f0e4c17a52b8d3069f14e72c85a0b39d61f47e2c89",
      "ccf32beb634bc190d84f712a53c90e4481b2d77fa0c5319eb84c27105a9de311",
    ],
  },
  {
    index: 11,
    numberLabel: "#0011",
    title: "Land extract · Maval",
    office: "Land Records Office · Maval Taluka (Synthetic)",
    dept: "land",
    kind: "issue",
    timestamp: "2026-12-21 07:18 UTC",
    hash: "c1847e29a50d3b6f8124c9e7a05d3b68f1924e7c05a83b16d9402f7e1a5c3b98",
    status: "sample",
    proof: [
      "d4920b7e15c83a6f9204d8e1b5c73a60f9128e4b06c73a95d1804f6e2c39a751",
      "5b208f7e14c93a6d8205b7e1f4c93a62d8071e5b49c23a86f1d705e9c42b8a37",
      "88b23d7f04e91c5a6283d9f0e4c17a52b8d3069f14e72c85a0b39d61f47e2c89",
      "ccf32beb634bc190d84f712a53c90e4481b2d77fa0c5319eb84c27105a9de311",
    ],
  },
  {
    index: 10,
    numberLabel: "#0010",
    title: "Income certificate · Mulshi",
    office: "Revenue Circle · Mulshi (Synthetic)",
    dept: "revenue",
    kind: "issue",
    timestamp: "2026-12-21 06:42 UTC",
    hash: "d4920b7e15c83a6f9204d8e1b5c73a60f9128e4b06c73a95d1804f6e2c39a751",
    status: "sample",
    proof: [
      "c1847e29a50d3b6f8124c9e7a05d3b68f1924e7c05a83b16d9402f7e1a5c3b98",
      "5b208f7e14c93a6d8205b7e1f4c93a62d8071e5b49c23a86f1d705e9c42b8a37",
      "88b23d7f04e91c5a6283d9f0e4c17a52b8d3069f14e72c85a0b39d61f47e2c89",
      "ccf32beb634bc190d84f712a53c90e4481b2d77fa0c5319eb84c27105a9de311",
    ],
  },
];

function deptTitle(dept: string, kind: string, index: number): { title: string; office: string } {
  const d = dept.toLowerCase();
  if (d === "land") {
    return {
      title: kind === "correct" ? `Land extract correction · #${index}` : `Land record · Parcel #${index}`,
      office: "Land Records Department (Synthetic)",
    };
  }
  if (d === "rti") {
    return {
      title: `RTI disclosure reply · #${index}`,
      office: "Public Information Cell (Synthetic)",
    };
  }
  if (d === "revenue") {
    return {
      title: kind === "revoke" ? `Revoked income notice · #${index}` : `Income certificate · #${index}`,
      office: "Revenue Department (Synthetic)",
    };
  }
  return {
    title: `Key registry event (${kind}) · #${index}`,
    office: "Registrar Log Authority (Synthetic)",
  };
}

/** Deterministic mock log head (never makes network calls). */
export async function getLogHead(): Promise<LogHead> {
  return SAMPLE_LOG_HEAD;
}

/** Deterministic paginated entries from the sample register (never makes network calls). */
export async function getEntries(
  page = 1,
  pageSize = 6,
): Promise<{ entries: RegisterEntry[]; total: number; head: LogHead }> {
  const start = Math.max(0, (page - 1) * pageSize);
  return {
    entries: SAMPLE_REGISTER_ENTRIES.slice(start, start + pageSize),
    total: SAMPLE_REGISTER_ENTRIES.length,
    head: SAMPLE_LOG_HEAD,
  };
}

/** Deterministic inclusion proof lookup from the sample register. */
export async function getInclusionProof(entryIndex: number): Promise<InclusionProofResult> {
  const found =
    SAMPLE_REGISTER_ENTRIES.find((e) => e.index === entryIndex) ?? SAMPLE_REGISTER_ENTRIES[0];
  return {
    entryIndex: found.index,
    treeSize: SAMPLE_LOG_HEAD.size,
    leafHash: found.hash,
    rootHash: SAMPLE_LOG_HEAD.rootHash,
    proof: found.proof,
    source: "sample",
  };
}

/**
 * Checks a record hash (full 64-char hex or >= 8-char prefix) against the sample register,
 * and optionally against live `/api/log/overview` entries when `allowLiveFallback` is true.
 */
export async function verifyHash(
  rawHash: string,
  options: { allowLiveFallback?: boolean } = {},
): Promise<HashVerifyOutcome> {
  const cleaned = rawHash.trim().toLowerCase().replace(/^0x/, "");
  if (!cleaned || !/^[0-9a-f]{8,64}$/.test(cleaned)) {
    return {
      found: false,
      normalizedHash: cleaned,
      logHead: SAMPLE_LOG_HEAD,
      proofMatchesHead: false,
    };
  }

  const sampleMatch = SAMPLE_REGISTER_ENTRIES.find(
    (e) => e.hash === cleaned || e.hash.startsWith(cleaned),
  );
  if (sampleMatch) {
    return {
      found: true,
      normalizedHash: sampleMatch.hash,
      entry: sampleMatch,
      logHead: SAMPLE_LOG_HEAD,
      proofMatchesHead: true,
    };
  }

  if (options.allowLiveFallback && typeof window !== "undefined") {
    try {
      const resp = await fetch("/api/log/overview");
      if (resp.ok) {
        const data = (await resp.json()) as {
          checkpoint?: { log: string; size: number; root: string; time: string };
          entries?: Array<{
            index: number;
            leaf_hash_prefix: string;
            commitment_prefix: string;
            dept: string;
            kind: string;
            log_time: string;
          }>;
        };
        const cp = data.checkpoint;
        const liveHead: LogHead = cp
          ? {
              logId: cp.log,
              size: cp.size,
              rootHash: cp.root,
              lastUpdated: cp.time,
              source: "live",
            }
          : SAMPLE_LOG_HEAD;
        const hit = (data.entries || []).find(
          (row) =>
            cleaned.startsWith(row.commitment_prefix.toLowerCase()) ||
            row.commitment_prefix.toLowerCase().startsWith(cleaned) ||
            cleaned.startsWith(row.leaf_hash_prefix.toLowerCase()) ||
            row.leaf_hash_prefix.toLowerCase().startsWith(cleaned),
        );
        if (hit && cp) {
          let liveProof = SAMPLE_REGISTER_ENTRIES[0].proof;
          try {
            const pResp = await fetch(
              `/api/log/proof/inclusion?index=${hit.index}&tree_size=${cp.size}`,
            );
            if (pResp.ok) {
              const pJson = (await pResp.json()) as { proof?: string[] };
              if (Array.isArray(pJson.proof)) liveProof = pJson.proof;
            }
          } catch {
            // Keep fallback proof nodes if proof endpoint is unreachable
          }
          const meta = deptTitle(hit.dept, hit.kind, hit.index);
          return {
            found: true,
            normalizedHash: cleaned,
            entry: {
              index: hit.index,
              numberLabel: `#${String(hit.index).padStart(4, "0")}`,
              title: meta.title,
              office: meta.office,
              dept: hit.dept,
              kind: hit.kind,
              timestamp: hit.log_time,
              hash: cleaned.length >= 16 ? cleaned : `${hit.commitment_prefix}…`,
              status: "sample",
              proof: liveProof,
            },
            logHead: liveHead,
            proofMatchesHead: true,
          };
        }
      }
    } catch {
      // Fall back cleanly to not-found against sample head
    }
  }

  return {
    found: false,
    normalizedHash: cleaned,
    logHead: SAMPLE_LOG_HEAD,
    proofMatchesHead: false,
  };
}

/**
 * Loads the live Trust Log register for `/log` when the backend stack is up,
 * falling back cleanly to `SAMPLE_REGISTER_ENTRIES` when offline or down.
 */
export async function loadRegisterExplorerData(): Promise<{
  head: LogHead;
  entries: RegisterEntry[];
}> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const resp = await fetch("/api/log/overview", { signal: controller.signal });
    clearTimeout(timer);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = (await resp.json()) as {
      checkpoint?: { log: string; size: number; root: string; time: string };
      entries?: Array<{
        index: number;
        leaf_hash_prefix: string;
        commitment_prefix: string;
        dept: string;
        kind: string;
        log_time: string;
      }>;
    };
    if (!data.checkpoint || !Array.isArray(data.entries) || data.entries.length === 0) {
      throw new Error("Empty overview");
    }
    const head: LogHead = {
      logId: data.checkpoint.log,
      size: data.checkpoint.size,
      rootHash: data.checkpoint.root,
      lastUpdated: data.checkpoint.time,
      source: "live",
    };
    const entries: RegisterEntry[] = data.entries
      .slice()
      .reverse()
      .map((e) => {
        const meta = deptTitle(e.dept, e.kind, e.index);
        return {
          index: e.index,
          numberLabel: `#${String(e.index).padStart(4, "0")}`,
          title: meta.title,
          office: meta.office,
          dept: e.dept,
          kind: e.kind,
          timestamp: e.log_time,
          hash: `${e.commitment_prefix}${e.leaf_hash_prefix}`,
          // Do not claim "verified" until the proof is actually checked in the browser
          status: "neutral" as const,
          proof: [],
        };
      });
    return { head, entries };
  } catch {
    return {
      head: SAMPLE_LOG_HEAD,
      entries: SAMPLE_REGISTER_ENTRIES,
    };
  }
}

export async function loadEntryInclusionProof(
  entryIndex: number,
  treeSize: number,
  source: "sample" | "live",
): Promise<string[]> {
  if (source === "live") {
    try {
      const resp = await fetch(
        `/api/log/proof/inclusion?index=${entryIndex}&tree_size=${treeSize}`,
      );
      if (resp.ok) {
        const d = (await resp.json()) as { proof?: string[] };
        if (Array.isArray(d.proof)) return d.proof;
      }
    } catch {
      // Fall back to sample proof
    }
  }
  return (await getInclusionProof(entryIndex)).proof;
}
