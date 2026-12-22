import React from "react";
import type { LandingSectionCopy } from "@/lib/i18n";
import { DiagramWrapper } from "./DiagramWrapper";

export interface SystemArchitectureDiagramProps {
  diagram: LandingSectionCopy["diagram"];
}

/**
 * Clean inline-SVG system diagram across all five Pramansetu components plus the audit channel.
 * - Zero lines pass behind or through any pill label or text.
 * - Single perpendicular crossing in the middle routing gap uses a subtle background halo.
 * - Theme-adaptive CSS custom properties guarantee crisp contrast in both Light and Dark themes.
 */
export function SystemArchitectureDiagram({ diagram }: SystemArchitectureDiagramProps) {
  const n = diagram.nodes;

  return (
    <DiagramWrapper
      ariaLabel={diagram.ariaLabel}
      caption={diagram.caption}
      textAlternativeLabel={diagram.showTextAlt}
      textAlternativeHideLabel={diagram.hideTextAlt}
      textAlternativeItems={diagram.textAltSteps}
    >
      <svg
        viewBox="0 0 820 392"
        fill="none"
        role="img"
        aria-label={diagram.ariaLabel}
        className="min-w-[780px] w-full h-auto block font-sans"
      >
        <defs>
          <marker
            id="ps-arrow-navy"
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path
              d="M1 1.5 8.5 5 1 8.5"
              stroke="var(--diag-stroke)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </marker>
          <marker
            id="ps-arrow-green"
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path
              d="M1 1.5 8.5 5 1 8.5"
              stroke="var(--diag-accent)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </marker>
          <marker
            id="ps-arrow-saffron"
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path
              d="M1 1.5 8.5 5 1 8.5"
              stroke="#EA580C"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </marker>
        </defs>

        {/* ================= LAYER 1: CONNECTORS ================= */}

        {/* Top stem 1: Signed salted fingerprint */}
        <path
          d="M267 44V104"
          stroke="var(--diag-stroke-muted)"
          strokeWidth="1.35"
          strokeDasharray="3 3"
        />

        {/* Top stem 2: Consistency proof & co-sign */}
        <path
          d="M553 44V104"
          stroke="var(--diag-accent)"
          strokeWidth="1.35"
          strokeDasharray="3 3"
        />

        {/* Horizontal 1: Departments -> Trust Log */}
        <path
          d="M224 108H304"
          stroke="var(--diag-stroke)"
          strokeWidth="1.85"
          strokeLinecap="round"
          markerEnd="url(#ps-arrow-navy)"
        />

        {/* Horizontal 2: Trust Log <-> Witnesses */}
        <path
          d="M516 108H590"
          stroke="var(--diag-accent)"
          strokeWidth="1.85"
          strokeLinecap="round"
          markerStart="url(#ps-arrow-green)"
          markerEnd="url(#ps-arrow-green)"
        />

        {/* Left Audit Channel: Departments -> Monitor */}
        <path
          d="M124 152V326H304"
          stroke="#EA580C"
          strokeWidth="1.85"
          strokeDasharray="5 4"
          strokeLinecap="round"
          strokeLinejoin="round"
          markerEnd="url(#ps-arrow-saffron)"
        />

        {/* Center Drop: Trust Log -> Monitor */}
        <path
          d="M410 152V278"
          stroke="var(--diag-stroke)"
          strokeWidth="1.85"
          strokeLinecap="round"
          markerEnd="url(#ps-arrow-navy)"
        />

        {/* Witnesses -> Monitor (clean rounded elbow joining center drop at y=194) */}
        <path
          d="M652 152V182Q652 194 640 194H410"
          stroke="var(--diag-stroke)"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Halo gap so Trust Log -> Citizen cleanly hops over the horizontal line */}
        <path
          d="M553 184V204"
          stroke="var(--panel)"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Trust Log -> Citizen Verifier (clean outer right path, never touches any pill) */}
        <path
          d="M510 132H541Q553 132 553 144V234Q553 246 565 246H684Q696 246 696 258V278"
          stroke="var(--diag-accent)"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          markerEnd="url(#ps-arrow-green)"
        />

        {/* ================= LAYER 2: EDGE PILLS ================= */}

        {/* Top pill 1: Signed salted fingerprint */}
        <g>
          <rect
            x="162"
            y="16"
            width="210"
            height="28"
            rx="14"
            fill="var(--diag-pill-bg)"
            stroke="var(--border-strong)"
            strokeWidth="1.25"
          />
          <text
            x="267"
            y="34.5"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="12"
            fontWeight="600"
          >
            {n.edgeAppend}
          </text>
        </g>

        {/* Top pill 2: Consistency proof & co-sign */}
        <g>
          <rect
            x="445"
            y="16"
            width="216"
            height="28"
            rx="14"
            fill="var(--diag-pill-bg)"
            stroke="var(--diag-accent)"
            strokeWidth="1.25"
          />
          <text
            x="553"
            y="34.5"
            textAnchor="middle"
            fill="var(--green-text)"
            fontSize="12"
            fontWeight="600"
          >
            {n.edgeCosign}
          </text>
        </g>

        {/* Left pill: Audit channel */}
        <g>
          <rect
            x="18"
            y="220"
            width="212"
            height="28"
            rx="14"
            fill="var(--diag-pill-bg)"
            stroke="#EA580C"
            strokeWidth="1.4"
          />
          <text
            x="124"
            y="238.5"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="12"
            fontWeight="600"
          >
            {n.edgeAudit}
          </text>
        </g>

        {/* Center pill: Snapshots & witness evidence (isolated cleanly at y=220..248) */}
        <g>
          <rect
            x="292"
            y="220"
            width="236"
            height="28"
            rx="14"
            fill="var(--diag-pill-bg)"
            stroke="var(--border-strong)"
            strokeWidth="1.25"
          />
          <text
            x="410"
            y="238.5"
            textAnchor="middle"
            fill="var(--text-secondary)"
            fontSize="12"
            fontWeight="600"
          >
            {n.edgeSnapshots}
          </text>
        </g>

        {/* Right pill: QR / .proof.json (centered cleanly on the green path at x=696) */}
        <g>
          <rect
            x="592"
            y="232"
            width="208"
            height="28"
            rx="14"
            fill="var(--diag-pill-bg)"
            stroke="var(--diag-accent)"
            strokeWidth="1.25"
          />
          <text
            x="696"
            y="250.5"
            textAnchor="middle"
            fill="var(--green-text)"
            fontSize="12"
            fontWeight="600"
          >
            {n.edgeProof}
          </text>
        </g>

        {/* ================= LAYER 3: COMPONENT NODES ================= */}

        {/* Node 1: Departments */}
        <g>
          <rect
            x="24"
            y="68"
            width="200"
            height="84"
            rx="14"
            fill="var(--diag-node-alt)"
            stroke="var(--diag-stroke)"
            strokeWidth="1.6"
          />
          <line
            x1="44"
            y1="77"
            x2="204"
            y2="77"
            stroke="var(--brand)"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.7"
          />
          <text
            x="124"
            y="108"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="15"
            fontWeight="700"
          >
            {n.deptTitle}
          </text>
          <text
            x="124"
            y="131"
            textAnchor="middle"
            fill="var(--text-secondary)"
            fontSize="12.5"
          >
            {n.deptSub}
          </text>
        </g>

        {/* Node 2: Trust Log (focal node with saffron bar) */}
        <g>
          <rect
            x="310"
            y="68"
            width="200"
            height="84"
            rx="14"
            fill="var(--diag-node-bg)"
            stroke="var(--diag-stroke)"
            strokeWidth="2"
          />
          <line
            x1="330"
            y1="77"
            x2="490"
            y2="77"
            stroke="#F97316"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <text
            x="410"
            y="108"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="15"
            fontWeight="700"
          >
            {n.logTitle}
          </text>
          <text
            x="410"
            y="131"
            textAnchor="middle"
            fill="var(--text-secondary)"
            fontSize="12.5"
          >
            {n.logSub}
          </text>
        </g>

        {/* Node 4: Witnesses */}
        <g>
          <rect
            x="596"
            y="68"
            width="200"
            height="84"
            rx="14"
            fill="var(--diag-node-alt)"
            stroke="var(--diag-accent)"
            strokeWidth="1.6"
          />
          <line
            x1="616"
            y1="77"
            x2="776"
            y2="77"
            stroke="var(--diag-accent)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <text
            x="696"
            y="108"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="15"
            fontWeight="700"
          >
            {n.witnessTitle}
          </text>
          <text
            x="696"
            y="131"
            textAnchor="middle"
            fill="var(--text-secondary)"
            fontSize="12.5"
          >
            {n.witnessSub}
          </text>
        </g>

        {/* Node 3: Independent Monitor */}
        <g>
          <rect
            x="310"
            y="284"
            width="200"
            height="84"
            rx="14"
            fill="var(--diag-node-alt)"
            stroke="var(--diag-stroke)"
            strokeWidth="1.6"
          />
          <line
            x1="330"
            y1="293"
            x2="490"
            y2="293"
            stroke="var(--brand)"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.7"
          />
          <text
            x="410"
            y="323"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="15"
            fontWeight="700"
          >
            {n.monitorTitle}
          </text>
          <text
            x="410"
            y="346"
            textAnchor="middle"
            fill="var(--text-secondary)"
            fontSize="12.5"
          >
            {n.monitorSub}
          </text>
        </g>

        {/* Node 5: Citizen Verifier */}
        <g>
          <rect
            x="596"
            y="284"
            width="200"
            height="84"
            rx="14"
            fill="var(--diag-node-bg)"
            stroke="var(--diag-accent)"
            strokeWidth="2"
          />
          <line
            x1="616"
            y1="293"
            x2="776"
            y2="293"
            stroke="var(--diag-accent)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <text
            x="696"
            y="323"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="15"
            fontWeight="700"
          >
            {n.citizenTitle}
          </text>
          <text
            x="696"
            y="346"
            textAnchor="middle"
            fill="var(--green-text)"
            fontSize="12.5"
            fontWeight="600"
          >
            {n.citizenSub}
          </text>
        </g>
      </svg>
    </DiagramWrapper>
  );
}
