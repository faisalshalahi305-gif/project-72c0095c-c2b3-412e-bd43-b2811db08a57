# Source and verification
Source: GitHub faisalshalahi305-gif/project-8d1fd440-ada2-4db3-aac8-3685a87ce785, main revision 07e2a0aa1e165107ca46c5574489d253bc8a7ccb.

The source app and design were copied; repository metadata, source credentials and generated migration/type files were not copied over the destination project. Lovable Cloud owns this instance's generated configuration and schema. Bundled 187 rules and ten original exam ranges were restored. No historical private attempts, favorites or identities were present in the repository.

## Checks
- Original bun run test: reproduced 39/40 passing; rule 141 generated a truncated `√(` mathematical island.
- Final bun run test: 49/49 passing across 8 files, original tests unchanged except added regression cases in math test files.
- Stress check: 100 generated questions per rule (18,700), all question/expression/option/solution islands parse; no fraction fallback found.
- Playwright: actual generated root with Arabic prose, saved answer, completed result, original solution and favorite.
- Playwright: six real questions from rules 70,83,96,103,120,160; fractions, comparisons, powers and nested roots verified on quiz and results at 1280x1800 and 390x844.
- Playwright: all content routes (home, rules, custom, exam, quiz, results, history, favorites), no page overflow or KaTeX errors in checked screens.
- Screenshot review caught conditional comparison deleting س and ص from its condition; fixed and rechecked with regression coverage.
- Playwright: exam settings save and reload; second anonymous session cannot read first session's attempt.
- Database: 187 rules, numbers 1 through 187. Four temporary test attempts removed and test settings restored. Favorites removed through the app.
- Latest platform build: build OK. Database advisor warnings are anonymous session policies intentionally retained from the source; owner-scoped RLS remains enforced.

## Limits
Only preview behavior was exercised; not yet published. Exhaustive visual correctness for every randomly generated possible question is not claimed. Historical private records require an export from the original project.

## Current import and completion — 2026-12-23
The earlier sections above are inherited source records, not checks performed in this destination.
- Actual imported source: scientific-math-formatter commit 45861d50582225d032e91d6e3a561d6728950811.
- All three source migrations applied byte-for-byte using Lovable's migration tool; count query returned 187 rules, min 1/max 187 and 187 documented templates.
- All 75 tests passed across 16 files, including cumulative clock, 90-second boundary, mastery thresholds, weakness prioritization and numeric search reload regression.
- Actual Python Playwright at desktop 1280×1800 and mobile 414×761 opened home, custom, rules, mastery, favorites, history and all ten exam pages without horizontal page overflow.
- Both sizes exercised rule-number search, documented rule details, five-question rule practice, calculator touch buttons and readonly/inputmode=none, collapsed scratchpad, answer saving, navigation, revisits, save-and-return, resume and finish.
- Clock simulation confirmed >90-second persistence, later revisit accumulation and slow review indication. Old unmeasured questions remain explicitly unmeasured.
- Result review displayed the documented rule-77 shortcut by quoting its original method, without creating another method.
- Authenticated Data API checks exercised record_question_progress, get_training_insights and find_seen_training_questions: cumulative duration cannot regress, finished attempts reject changes, invalid bounds reject, unanswered completed questions count as errors, remedial questions do not repeat prior questions, and a second session cannot see/write the first session's attempt.
- Browser-created attempts were removed; anonymous test identities are not edited.
- Database advisor has only anonymous-session policy warnings: intentional source behavior retained, with owner isolation exercised.
- Screenshots reviewed from /tmp/browser/training-insights. Published deployment and exhaustive possible randomized questions are not claimed checked.
