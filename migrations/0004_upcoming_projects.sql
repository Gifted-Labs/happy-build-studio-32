-- Upcoming projects, and the richer Get Involved forms that feed them.
--
-- An upcoming project is an ordinary `projects` row whose status is 'Upcoming':
-- it has a page, photographs and a place in /admin like any other, plus the
-- targets below. Once it has happened the foundation flips the status to
-- 'Completed' and the same page becomes the record of it.
--
-- Every column here is added rather than the tables rebuilt, so this applies to
-- the live database without touching a single existing row.

-- Whole Ghana cedis. NULL means the project is not asking for money.
ALTER TABLE projects ADD COLUMN goal_amount INTEGER;
-- Entered by the team from what has actually arrived — pledges on the site are
-- intent, not payment, so they are never added up into this figure.
ALTER TABLE projects ADD COLUMN raised_amount INTEGER NOT NULL DEFAULT 0;
-- NULL means the project is not asking for volunteers.
ALTER TABLE projects ADD COLUMN volunteers_needed INTEGER;
-- string[] — items the project needs donated, shown as a checklist on its page.
ALTER TABLE projects ADD COLUMN needs TEXT NOT NULL DEFAULT '[]';

-- Optional on every form; the team often prefers to call or WhatsApp.
ALTER TABLE submissions ADD COLUMN phone TEXT;
-- JSON object of label → answer for the questions particular to one form
-- (organisation, items offered, workshop topic…), shown as-is in the inbox.
ALTER TABLE submissions ADD COLUMN details TEXT;
-- The upcoming project a pledge or volunteer sign-up is for; NULL for general.
ALTER TABLE submissions ADD COLUMN project_slug TEXT;

-- Counting each project's volunteers and pledges for its page.
CREATE INDEX IF NOT EXISTS idx_submissions_project
  ON submissions (project_slug, kind);
