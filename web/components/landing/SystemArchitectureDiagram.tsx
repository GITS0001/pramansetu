import React from "react";
import type { LandingSectionCopy } from "@/lib/i18n";
import { DiagramWrapper } from "./DiagramWrapper";

export interface SystemArchitectureDiagramProps {
  diagram: LandingSectionCopy["diagram"];
}

/**
 * Static inline-SVG system diagram across all five Pramansetu components plus the audit channel.
 * - Uses `min-w-[760px]` inside DiagramWrapper's keyboard-scrollable container so at 360px screen width
 *   the SVG renders at >= 1:1 CSS scale (all SVG text >= 12.5px–15px, never shrunk unreadably).
 * - All text colours (#131A2E, #334155, #1A7A34) achieve >= 5.1:1 contrast on their #FFFFFF / #F7F9FB fills.
 * - Zero decorative motion and generous clearance between edge-label pills and component boxes.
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
        viewBox="0 0 780 364"
        fill="none"
        role="img"
        aria-label={diagram.ariaLabel}
        className="min-w-[760px] w-full h-auto block font-sans"
      >
        <defs>
          <marker
            id="ps-arrow-navy"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path
              d="M1 1.5 8.5 5 1 8.5"
              stroke="#131A2E"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </marker>
          <marker
            id="ps-arrow-green"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path
              d="M1 1.5 8.5 5 1 8.5"
              stroke="#1F8A3B"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </marker>
        </defs>

        {/* Top edge label 1: Signed salted fingerprint (sits cleanly above boxes y=14..40) */}
        <rect x="155" y="14" width="196" height="26" rx="13" fill="#FFFFFF" stroke="#D5DCE6" strokeWidth="1.25" />
        <text x="253" y="31" textAnchor="middle" fill="#131A2E" fontSize="12.5" fontWeight="600">
          {n.edgeAppend}
        </text>
        <path d="M253 40V100" stroke="#CBD5E1" strokeWidth="1.25" strokeDasharray="3 3" />

        {/* Top edge label 2: Consistency proof & co-sign (sits cleanly above boxes y=14..40) */}
        <rect x="433" y="14" width="196" height="26" rx="13" fill="#FFFFFF" stroke="#1F8A3B" strokeWidth="1.25" />
        <text x="531" y="31" textAnchor="middle" fill="#1A7A34" fontSize="12.5" fontWeight="600">
          {n.edgeCosign}
        </text>
        <path d="M531 40V100" stroke="#86EFAC" strokeWidth="1.25" strokeDasharray="3 3" />

        {/* Connector 1: Departments -> Trust Log */}
        <path
          d="M214 102H288"
          stroke="#131A2E"
          strokeWidth="1.75"
          strokeLinecap="round"
          markerEnd="url(#ps-arrow-navy)"
        />

        {/* Connector 2: Trust Log <-> Witnesses */}
        <path
          d="M494 102H566"
          stroke="#1F8A3B"
          strokeWidth="1.75"
          strokeLinecap="round"
          markerStart="url(#ps-arrow-green)"
          markerEnd="url(#ps-arrow-green)"
        />

        {/* Connector 3: Departments -> Monitor (Audit channel) */}
        <path
          d="M116 144V286H288"
          stroke="#131A2E"
          strokeWidth="1.75"
          strokeDasharray="5 4"
          strokeLinecap="round"
          markerEnd="url(#ps-arrow-navy)"
        />
        <rect x="34" y="196" width="222" height="26" rx="13" fill="#FFFFFF" stroke="#C9A227" strokeWidth="1.5" />
        <text x="145" y="213" textAnchor="middle" fill="#131A2E" fontSize="12.5" fontWeight="600">
          {n.edgeAudit}
        </text>

        {/* Connector 4: Trust Log & Witnesses -> Monitor */}
        <path
          d="M392 144V238"
          stroke="#131A2E"
          strokeWidth="1.75"
          strokeLinecap="round"
          markerEnd="url(#ps-arrow-navy)"
        />
        <path d="M622 144V178H392" stroke="#131A2E" strokeWidth="1.75" strokeLinecap="round" />
        <rect x="292" y="166" width="200" height="26" rx="13" fill="#FFFFFF" stroke="#D5DCE6" strokeWidth="1.25" />
        <text x="392" y="183" textAnchor="middle" fill="#334155" fontSize="12.5" fontWeight="600">
          {n.edgeSnapshots}
        </text>

        {/* Connector 5: Trust Log -> Citizen Verifier */}
        <path
          d="M466 144V208H665V238"
          stroke="#1F8A3B"
          strokeWidth="1.75"
          strokeLinecap="round"
          markerEnd="url(#ps-arrow-green)"
        />
        <rect x="542" y="196" width="208" height="26" rx="13" fill="#FFFFFF" stroke="#1F8A3B" strokeWidth="1.25" />
        <text x="646" y="213" textAnchor="middle" fill="#1A7A34" fontSize="12.5" fontWeight="600">
          {n.edgeProof}
        </text>

        {/* Node 1: Departments */}
        <rect x="22" y="64" width="190" height="78" rx="12" fill="#F7F9FB" stroke="#131A2E" strokeWidth="1.75" />
        <text x="117" y="96" textAnchor="middle" fill="#131A2E" fontSize="15" fontWeight="700">
          {n.deptTitle}
        </text>
        <text x="117" y="120" textAnchor="middle" fill="#334155" fontSize="13">
          {n.deptSub}
        </text>

        {/* Node 2: Trust Log */}
        <rect x="294" y="64" width="196" height="78" rx="12" fill="#FFFFFF" stroke="#131A2E" strokeWidth="2" />
        <line x1="308" y1="72" x2="476" y2="72" stroke="#C9A227" strokeWidth="2.5" strokeLinecap="round" />
        <text x="392" y="98" textAnchor="middle" fill="#131A2E" fontSize="15" fontWeight="700">
          {n.logTitle}
        </text>
        <text x="392" y="121" textAnchor="middle" fill="#334155" fontSize="13">
          {n.logSub}
        </text>

        {/* Node 4: Witnesses */}
        <rect x="572" y="64" width="186" height="78" rx="12" fill="#F7F9FB" stroke="#1F8A3B" strokeWidth="1.75" />
        <text x="665" y="96" textAnchor="middle" fill="#131A2E" fontSize="15" fontWeight="700">
          {n.witnessTitle}
        </text>
        <text x="665" y="120" textAnchor="middle" fill="#334155" fontSize="13">
          {n.witnessSub}
        </text>

        {/* Node 3: Independent Monitor */}
        <rect x="294" y="244" width="196" height="82" rx="12" fill="#F7F9FB" stroke="#131A2E" strokeWidth="1.75" />
        <text x="392" y="277" textAnchor="middle" fill="#131A2E" fontSize="15" fontWeight="700">
          {n.monitorTitle}
        </text>
        <text x="392" y="302" textAnchor="middle" fill="#334155" fontSize="13">
          {n.monitorSub}
        </text>

        {/* Node 5: Citizen Verifier */}
        <rect x="572" y="244" width="186" height="82" rx="12" fill="#FFFFFF" stroke="#1F8A3B" strokeWidth="2" />
        <text x="665" y="277" textAnchor="middle" fill="#131A2E" fontSize="15" fontWeight="700">
          {n.citizenTitle}
        </text>
        <text x="665" y="302" textAnchor="middle" fill="#1A7A34" fontSize="13" fontWeight="600">
          {n.citizenSub}
        </text>
      </svg>
    </DiagramWrapper>
  );
}
