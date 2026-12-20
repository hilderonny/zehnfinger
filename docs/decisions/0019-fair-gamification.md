# 0019 – Fair gamification: reward skill, never compulsion

- **Status:** accepted
- **Date:** 2026-12-20
- **Note:** perseverance rewards in 0020.

## Context
The owner wants fun rewards (achievements, badges) for children, but nothing that lures them into using the app without breaks.

## Decision
Principles, binding for every reward feature:
- Reward skill (accuracy, speed, course progress, total amount), never time spent or daily presence.
- No streaks, daily goals, expiring rewards, push notifications, random rewards or comparison with others.
- Nothing is lost by a break; the app suggests breaks (hint after about 15 minutes of continuous practice, with a small loosening exercise, deliberately without a badge).

M4 scope: stars per lesson (1 from 90 %, 2 from 95 %, 3 from 98 % accuracy plus a small minimum speed), badges with a showcase that shows how to earn each one (no secret badges), personal records („Neuer Rekord!“), break hint, printable certificate after the course (name entered only for printing, not stored). A star map for the lessons comes in a later stage.

Progress format of 0018 gains `totalKeystrokes` from M2 on, so amount badges count keystrokes typed before M4.

## Rationale
Children should enjoy progress without being trained into compulsive use.

## Alternatives
- Streaks and daily goals: effective for engagement, but exactly the pressure the owner rules out.
- Secret badges: surprise, but invite aimless trying.
- Star map in M4: much design work; moved to a later stage.
