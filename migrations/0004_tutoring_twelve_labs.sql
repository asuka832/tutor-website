-- Expand hero micro-lab catalog from 7 to 12 high-school STEM difficulty modules

INSERT INTO tutoring_lab_metrics (card_id)
VALUES
  ('circumscribed-sphere'),
  ('normal-three-sigma'),
  ('orbital-transfer'),
  ('ideal-transformer'),
  ('electrochem-ions')
ON CONFLICT (card_id) DO NOTHING;
