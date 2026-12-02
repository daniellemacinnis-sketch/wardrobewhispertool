# Feedback and founding testers

Add the four requested features without changing existing wardrobe behaviour.

## What you will see

- A **Give feedback** button in every page footer opens the three-question form, with both consent boxes unticked. Signed-in members also see it automatically once on their third separate day of use.
- The existing admin page gains **Signups** and **Feedback** tabs. Feedback includes every answer, consent choice, date, page and UTM source, plus a CSV download.
- A public **Founding testers** page at `/founding-testers` shows consented first names, oldest first so the newest is last. Its empty message appears until someone opts in.
- A signed-out visitor sees one small founding-tester invitation per visit beneath a sample outfit.
- A signed-in Today checklist tracks **Add 5 pieces**, **Get your first outfit** and **Tell us one thing**, then disappears when all three are complete.

## Technical details

- Create a private `feedback` table with insert-only access for visitors, owner-linked inserts for signed-in users and admin-only row reads.
- Use validated server functions for anonymous and signed-in submissions, third-day status, the admin report and the consented public name list. Anonymous submissions never accept a user ID.
- Reuse the existing account activity and account storage for third-day prompting and checklist progress. Include feedback in account deletion.
- Add focused tests for validation, consent, name ordering, third-day eligibility, checklist progress and CSV escaping, then verify the main browser flows.
