-- Sample MGNREGA Performance Data for Testing
-- This inserts sample data for a few districts to demonstrate the application

INSERT INTO monthly_performance (district_name, month, fin_year, total_households_worked, avg_days_employment_per_hh, payment_percentage_15_days, last_updated) VALUES
  -- Meerut
  ('Meerut', 'October', '2024-25', 15234, 45.5, 78.3, CURRENT_TIMESTAMP),
  ('Meerut', 'September', '2024-25', 14892, 43.2, 75.8, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Agra
  ('Agra', 'October', '2024-25', 18456, 52.3, 82.1, CURRENT_TIMESTAMP),
  ('Agra', 'September', '2024-25', 17234, 48.7, 79.5, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Lucknow
  ('Lucknow', 'October', '2024-25', 12345, 38.9, 85.2, CURRENT_TIMESTAMP),
  ('Lucknow', 'September', '2024-25', 11987, 36.4, 83.7, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Varanasi
  ('Varanasi', 'October', '2024-25', 16789, 47.8, 80.5, CURRENT_TIMESTAMP),
  ('Varanasi', 'September', '2024-25', 15432, 44.2, 77.9, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Prayagraj
  ('Prayagraj', 'October', '2024-25', 14567, 42.1, 76.8, CURRENT_TIMESTAMP),
  ('Prayagraj', 'September', '2024-25', 13890, 39.5, 74.2, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Kanpur Nagar
  ('Kanpur Nagar', 'October', '2024-25', 19234, 55.7, 88.4, CURRENT_TIMESTAMP),
  ('Kanpur Nagar', 'September', '2024-25', 18567, 52.3, 85.9, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Ghaziabad
  ('Ghaziabad', 'October', '2024-25', 11234, 35.6, 72.3, CURRENT_TIMESTAMP),
  ('Ghaziabad', 'September', '2024-25', 10987, 33.2, 69.8, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Gorakhpur
  ('Gorakhpur', 'October', '2024-25', 17890, 51.2, 81.7, CURRENT_TIMESTAMP),
  ('Gorakhpur', 'September', '2024-25', 16543, 48.9, 79.3, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Bareilly
  ('Bareilly', 'October', '2024-25', 13456, 40.8, 77.5, CURRENT_TIMESTAMP),
  ('Bareilly', 'September', '2024-25', 12789, 38.4, 75.1, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Aligarh
  ('Aligarh', 'October', '2024-25', 15678, 46.3, 79.8, CURRENT_TIMESTAMP),
  ('Aligarh', 'September', '2024-25', 14890, 43.7, 77.2, CURRENT_TIMESTAMP - INTERVAL '1 month')
ON CONFLICT (district_name, month, fin_year) DO NOTHING;
