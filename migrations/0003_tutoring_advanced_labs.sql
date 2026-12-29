-- Upgrade hero micro-lab catalog to 7 high-school STEM core difficulty modules

DELETE FROM tutoring_lab_metrics
WHERE card_id IN ('fraction', 'recursion', 'algebra', 'volume', 'vectors', 'trig', 'angles');

INSERT INTO tutoring_lab_metrics (card_id)
VALUES
  ('nested-roots'),
  ('tangent-bound'),
  ('conic-eccentricity'),
  ('em-induction-rod'),
  ('magnetic-circle'),
  ('acid-delta-ph'),
  ('chem-equilibrium-vt')
ON CONFLICT (card_id) DO NOTHING;
