import React from "react";
import type { LandingSectionCopy } from "@/lib/i18n";
import { TEAM_MEMBERS, type TeamMember } from "@/lib/site";
import { Reveal } from "./Reveal";
import { Section } from "./Section";
import { SectionHeading } from "./SectionHeading";

export interface TeamSectionProps {
  team: LandingSectionCopy["team"];
  /** Defaults to TEAM_MEMBERS from web/lib/site.ts; overrideable in unit tests. */
  members?: readonly TeamMember[];
}

export function TeamSection({ team, members = TEAM_MEMBERS }: TeamSectionProps) {
  return (
    <Section id="team" variant="white" ariaLabelledby="team-heading">
      <Reveal className="space-y-8">
        <SectionHeading id="team-heading" eyebrow={team.eyebrow} title={team.title} />

        <div className="rounded-[12px] border border-[#D5DCE6] bg-[#F7F9FB] p-6 sm:p-8 space-y-5 shadow-[var(--shadow-card)]">
          <div className="space-y-2">
            <p className="font-serif-heading text-xl sm:text-2xl font-bold text-[#131A2E]">
              {team.orgLine}
            </p>
            <p className="text-base font-medium text-[var(--green-text)]">{team.trackLine}</p>
          </div>

          <div className="pt-4 border-t border-[#D5DCE6] space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
              {team.problemTitleLabel}
            </p>
            <p className="font-serif-heading text-lg font-bold text-[#131A2E]">
              {team.problemTitle}
            </p>
          </div>

          {members.length > 0 ? (
            <div className="pt-4 border-t border-[#D5DCE6] space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
                {team.membersTitle}
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {members.map((m) => (
                  <li
                    key={`${m.name}-${m.role || ""}`}
                    className="rounded-[10px] border border-[#D5DCE6] bg-white px-4 py-3"
                  >
                    <p className="text-base font-semibold text-[#131A2E]">{m.name}</p>
                    {m.role ? <p className="text-sm text-[#475569]">{m.role}</p> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </Reveal>
    </Section>
  );
}
