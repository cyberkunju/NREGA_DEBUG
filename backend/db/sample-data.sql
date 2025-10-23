-- Sample MGNREGA Performance Data for Testing
-- This inserts sample data for districts across India to demonstrate the application
-- Note: Real data should be loaded via the ETL service from data.gov.in API

INSERT INTO monthly_performance (district_name, month, fin_year, total_households_worked, avg_days_employment_per_hh, payment_percentage_15_days, last_updated) VALUES
  -- Uttar Pradesh
  ('Meerut', 'October', '2024-25', 15234, 45.5, 78.3, CURRENT_TIMESTAMP),
  ('Meerut', 'September', '2024-25', 14892, 43.2, 75.8, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Agra', 'October', '2024-25', 18456, 52.3, 82.1, CURRENT_TIMESTAMP),
  ('Agra', 'September', '2024-25', 17234, 48.7, 79.5, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Lucknow', 'October', '2024-25', 12345, 38.9, 85.2, CURRENT_TIMESTAMP),
  ('Lucknow', 'September', '2024-25', 11987, 36.4, 83.7, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Varanasi', 'October', '2024-25', 16789, 47.8, 80.5, CURRENT_TIMESTAMP),
  ('Varanasi', 'September', '2024-25', 15432, 44.2, 77.9, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Prayagraj', 'October', '2024-25', 14567, 42.1, 76.8, CURRENT_TIMESTAMP),
  ('Prayagraj', 'September', '2024-25', 13890, 39.5, 74.2, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Kanpur Nagar', 'October', '2024-25', 19234, 55.7, 88.4, CURRENT_TIMESTAMP),
  ('Kanpur Nagar', 'September', '2024-25', 18567, 52.3, 85.9, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Ghaziabad', 'October', '2024-25', 11234, 35.6, 72.3, CURRENT_TIMESTAMP),
  ('Ghaziabad', 'September', '2024-25', 10987, 33.2, 69.8, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Gorakhpur', 'October', '2024-25', 17890, 51.2, 81.7, CURRENT_TIMESTAMP),
  ('Gorakhpur', 'September', '2024-25', 16543, 48.9, 79.3, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Bareilly', 'October', '2024-25', 13456, 40.8, 77.5, CURRENT_TIMESTAMP),
  ('Bareilly', 'September', '2024-25', 12789, 38.4, 75.1, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Aligarh', 'October', '2024-25', 15678, 46.3, 79.8, CURRENT_TIMESTAMP),
  ('Aligarh', 'September', '2024-25', 14890, 43.7, 77.2, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Maharashtra
  ('Pune', 'October', '2024-25', 21345, 58.2, 91.5, CURRENT_TIMESTAMP),
  ('Pune', 'September', '2024-25', 20234, 55.8, 89.2, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Mumbai', 'October', '2024-25', 8234, 28.5, 68.3, CURRENT_TIMESTAMP),
  ('Mumbai', 'September', '2024-25', 7890, 26.2, 65.8, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Nagpur', 'October', '2024-25', 19456, 54.3, 87.6, CURRENT_TIMESTAMP),
  ('Nagpur', 'September', '2024-25', 18678, 52.1, 85.3, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Ahmednagar', 'October', '2024-25', 17890, 51.7, 84.2, CURRENT_TIMESTAMP),
  ('Ahmednagar', 'September', '2024-25', 16892, 49.3, 82.1, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Karnataka
  ('Bangalore Urban', 'October', '2024-25', 15234, 42.8, 88.9, CURRENT_TIMESTAMP),
  ('Bangalore Urban', 'September', '2024-25', 14567, 40.5, 86.5, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Mysuru', 'October', '2024-25', 18234, 52.3, 90.2, CURRENT_TIMESTAMP),
  ('Mysuru', 'September', '2024-25', 17456, 50.1, 88.1, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Belgaum', 'October', '2024-25', 20123, 56.7, 89.5, CURRENT_TIMESTAMP),
  ('Belgaum', 'September', '2024-25', 19345, 54.3, 87.2, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Tamil Nadu
  ('Chennai', 'October', '2024-25', 12345, 35.6, 82.3, CURRENT_TIMESTAMP),
  ('Chennai', 'September', '2024-25', 11789, 33.2, 80.1, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Coimbatore', 'October', '2024-25', 19234, 55.8, 91.2, CURRENT_TIMESTAMP),
  ('Coimbatore', 'September', '2024-25', 18456, 53.4, 89.5, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Madurai', 'October', '2024-25', 17890, 51.3, 88.7, CURRENT_TIMESTAMP),
  ('Madurai', 'September', '2024-25', 16892, 49.1, 86.3, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- West Bengal
  ('Kolkata', 'October', '2024-25', 9234, 28.9, 75.6, CURRENT_TIMESTAMP),
  ('Kolkata', 'September', '2024-25', 8956, 27.2, 73.2, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('24 Parganas North', 'October', '2024-25', 22345, 62.3, 92.1, CURRENT_TIMESTAMP),
  ('24 Parganas North', 'September', '2024-25', 21456, 60.1, 90.3, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Howrah', 'October', '2024-25', 18234, 53.2, 87.9, CURRENT_TIMESTAMP),
  ('Howrah', 'September', '2024-25', 17345, 50.8, 85.6, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Gujarat
  ('Ahmedabad', 'October', '2024-25', 14567, 41.2, 79.8, CURRENT_TIMESTAMP),
  ('Ahmedabad', 'September', '2024-25', 13789, 39.1, 77.5, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Surat', 'October', '2024-25', 16234, 46.8, 84.3, CURRENT_TIMESTAMP),
  ('Surat', 'September', '2024-25', 15456, 44.5, 82.1, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Vadodara', 'October', '2024-25', 17890, 52.1, 86.7, CURRENT_TIMESTAMP),
  ('Vadodara', 'September', '2024-25', 16892, 49.8, 84.3, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Rajasthan
  ('Jaipur', 'October', '2024-25', 19234, 55.3, 88.9, CURRENT_TIMESTAMP),
  ('Jaipur', 'September', '2024-25', 18345, 52.9, 86.5, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Jodhpur', 'October', '2024-25', 18456, 53.7, 87.2, CURRENT_TIMESTAMP),
  ('Jodhpur', 'September', '2024-25', 17567, 51.3, 85.1, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Udaipur', 'October', '2024-25', 16789, 48.9, 85.6, CURRENT_TIMESTAMP),
  ('Udaipur', 'September', '2024-25', 15892, 46.5, 83.2, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Bihar
  ('Patna', 'October', '2024-25', 20345, 58.7, 81.3, CURRENT_TIMESTAMP),
  ('Patna', 'September', '2024-25', 19456, 56.2, 79.1, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Gaya', 'October', '2024-25', 21456, 62.1, 83.7, CURRENT_TIMESTAMP),
  ('Gaya', 'September', '2024-25', 20567, 59.8, 81.5, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Kerala
  ('Thiruvananthapuram', 'October', '2024-25', 14234, 40.8, 93.5, CURRENT_TIMESTAMP),
  ('Thiruvananthapuram', 'September', '2024-25', 13567, 38.5, 91.2, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Kochi', 'October', '2024-25', 13456, 38.9, 92.8, CURRENT_TIMESTAMP),
  ('Kochi', 'September', '2024-25', 12789, 36.7, 90.5, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  
  -- Telangana
  ('Hyderabad', 'October', '2024-25', 11234, 32.5, 85.7, CURRENT_TIMESTAMP),
  ('Hyderabad', 'September', '2024-25', 10678, 30.2, 83.4, CURRENT_TIMESTAMP - INTERVAL '1 month'),
  ('Warangal', 'October', '2024-25', 18456, 53.8, 88.9, CURRENT_TIMESTAMP),
  ('Warangal', 'September', '2024-25', 17567, 51.4, 86.6, CURRENT_TIMESTAMP - INTERVAL '1 month')
ON CONFLICT (district_name, month, fin_year) DO NOTHING;
