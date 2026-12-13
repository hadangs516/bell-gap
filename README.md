# Bell Gap

**An audit that measures whether the first bell and the first bus agree — and buys back minutes instead of buses.**

FRONTIER//26 · SPARK (Ideathon) track · solo entry by Jiyu Han, December 2026.

- **Proposal (PDF, 9 pages):** [proposal.pdf](proposal.pdf)
- **One-page site:** https://hadangs516.github.io/bell-gap/

## The idea

Every school morning is an appointment between two institutions that never speak: a bell and a bus.
For each neighbourhood, Bell Gap finds the earliest feasible arrival at the school gate on the existing
bus service and subtracts it from the first bell:

    gap_i = bell - A_i - b        (b = five-minute buffer)

A negative gap is a *bell-infeasible* cell. The **Bell Gap Index** is the student-weighted share of
infeasible cells. The audit returns three things:

1. a **Gap Map** — red cells, each naming the deciding trip;
2. a **Fix Menu** — bell shifts, retimed runs, one inserted run, a short feeder, a moved stop, priced per
   rescued student;
3. a **report** for the school, the city and parents, generated from the same output table.

## Why

Pohang stopped its unlicensed private school buses in November 2024; by February 2025 twenty-two schools
had signed their own contracts to keep students moving. The legal problem was solved with a fleet. The
timing problem was not. The city subsidises about 194 buses to the tune of 37.9 billion won a year
(2024), and no instrument holds the timetable and the school bell side by side.

## What is in this repository

| Path | What it is |
| --- | --- |
| `proposal.pdf` | The full proposal (problem, method, fix menu, feasibility, impact, privacy, roadmap, references) |
| `index.html` | The one-page site (GitHub Pages) |
| `assets/fig1_timeline.png` | Figure 1 — what a bell gap is |
| `tests/site.test.mjs` | Checks for the one-page site (audit-screen logic, contrast, mobile and accessibility rules): `node tests/site.test.mjs` |

The audit code is not in this repository yet: SPARK is an ideathon track and asks for a researched
proposal, not a prototype. The four-week pilot described in the proposal is the next step, and its code
will be published here.

## Sources

Cited in the proposal: Yeongnam Ilbo (3 Mar 2025); Pohang City Council statement (10 Jun 2025); Jeju
Provincial Office of Education student survey (25 Nov 2026, n = 3,257); Kim et al., *J Environ Health
Sci* 2024;50(2):157–166; AAP, *Pediatrics* 2014;134(3):642–649; TAGO open transit data; OpenStreetMap.

## AI disclosure

AI tools were used for literature search assistance and for drafting and editing the proposal. Every
figure is quoted from the cited source, and the method is the author's.
