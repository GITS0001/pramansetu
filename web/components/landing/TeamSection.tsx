import React from "react";
import type { LandingSectionCopy } from "@/lib/i18n";
import { TEAM_MEMBERS, type TeamMember } from "@/lib/site";
import { Reveal } from "./Reveal";
import { Section } from "./Section";
import { SectionHeading } from "./SectionHeading";

export interface TeamSectionProps {
  team: LandingSectionCopy["team"];
  members?: readonly TeamMember[];
}

export function TeamSection({ team, members = TEAM_MEMBERS }: TeamSectionProps) {
  return (
    <Section id="team" variant="white" ariaLabelledby="team-heading">
      <Reveal className="space-y-8">
        <SectionHeading id="team-heading" title={team.title} />

        <div className="rounded-[2px] border border-[var(--line)] ps-accent-left bg-[var(--card)] p-6 sm:p-8 space-y-5">
          <div className="space-y-2">
            <p className="font-serif-heading text-xl sm:text-2xl font-bold text-[var(--ink)]">
              {team.orgLine}
            </p>
            <p className="text-base font-medium text-[var(--accent-ink)]">{team.trackLine}</p>
          </div>

          <div className="pt-4 border-t border-[var(--line)] space-y-1">
            <p className="text-xs font-bold text-[var(--muted)]">{team.problemTitleLabel}</p>
            <p className="font-serif-heading text-lg font-bold text-[var(--ink)]">
              {team.problemTitle}
            </p>
          </div>

          {members.length > 0 ? (
            <div className="pt-4 border-t border-[var(--line)] space-y-3">
              <p className="text-xs font-bold text-[var(--muted)]">{team.membersTitle}</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {members.map((m) => (
                  <li
                    key={`${m.name}-${m.role || ""}`}
                    className="rounded-[2px] border border-[var(--line)] bg-[var(--subtle)] px-4 py-3"
                  >
                    <p className="text-base font-semibold text-[var(--ink)]">{m.name}</p>
                    {m.role ? <p className="text-sm text-[var(--muted)]">{m.role}</p> : null}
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
