# Testing Guide - All-India District Data

## Quick Start

### 1. Start the Application

```bash
# Start all services
docker compose up -d

# Wait for services to be ready (about 30-60 seconds)
docker compose ps

# Check logs if needed
docker compose logs postgres
docker compose logs backend
docker compose logs frontend
```

### 2. Verify Database Initialization

```bash
# Check that sample data was loaded
docker compose exec postgres psql -U postgres -d mgnrega -c "SELECT COUNT(*) FROM districts;"
# Should show: 35

docker compose exec postgres psql -U postgres -d mgnrega -c "SELECT COUNT(*) FROM monthly_performance;"
# Should show: 70 (35 districts × 2 months each)
```

### 3. Test Backend API

#### Test Districts Endpoint
```bash
curl http://localhost:3001/api/districts
```

Expected output: JSON with 35 districts including Pune, Bangalore Urban, Mumbai, Chennai, Kolkata, etc.

#### Test Performance Endpoints

**Test Pune:**
```bash
curl http://localhost:3001/api/performance/Pune
```

Expected output:
```json
{
  "district": "Pune",
  "currentMonth": {
    "month": "October",
    "year": "2024-25",
    "paymentPercentage": 91.5,
    "totalHouseholds": 21345,
    "averageDays": 58.2
  },
  "previousMonth": {
    "paymentPercentage": 89.2
  },
  "trend": "improving",
  "lastUpdated": "2025-10-23T..."
}
```

**Test Bangalore:**
```bash
curl "http://localhost:3001/api/performance/Bangalore%20Urban"
```

Expected output: Similar JSON with Bangalore Urban data

**Test Other Districts:**
```bash
# Mumbai
curl http://localhost:3001/api/performance/Mumbai

# Chennai
curl http://localhost:3001/api/performance/Chennai

# Kolkata
curl http://localhost:3001/api/performance/Kolkata

# Hyderabad
curl http://localhost:3001/api/performance/Hyderabad
```

### 4. Test Frontend Application

Open http://localhost:3000 in your browser.

#### Test Search Functionality

1. **Search for "Pune":**
   - Type "pune" in the search bar
   - Should show "Pune" in dropdown
   - Click on "Pune"
   - Should navigate to Pune's report card
   - Should display metrics: payment %, households, days, trend

2. **Search for "Bengaluru" or "Bangalore":**
   - Type "bangalore" or "bengaluru"
   - Should show "Bangalore Urban" in dropdown
   - Click on it
   - Should navigate to Bangalore Urban's report card

3. **Test Other Searches:**
   - "Mumbai" → Should find Mumbai
   - "Chennai" → Should find Chennai
   - "Kolkata" → Should find Kolkata
   - "Hyderabad" → Should find Hyderabad
   - "Jaipur" → Should find Jaipur
   - "Patna" → Should find Patna

4. **Test Partial Searches:**
   - "ban" → Should show "Bangalore Urban"
   - "mum" → Should show "Mumbai"
   - "chen" → Should show "Chennai"

#### Test Map Functionality

1. **View District Markers:**
   - Map should display markers for all 35 districts
   - Markers should be distributed across India
   - Should see clusters in different regions:
     - North: UP, Rajasthan, Bihar
     - West: Maharashtra, Gujarat
     - South: Karnataka, Tamil Nadu, Kerala, Telangana
     - East: West Bengal

2. **Click on Markers:**
   - Click on Pune marker (Western India)
   - Should navigate to Pune's report card
   - Go back and click on Bangalore marker (South India)
   - Should navigate to Bangalore Urban's report card

3. **Map Interactions:**
   - Zoom in/out - markers should remain visible
   - Pan around - should see markers across India
   - Hover over markers - should show district names (if implemented)

#### Test Report Cards

For each district you navigate to, verify:

1. **District Name**: Displayed correctly at top
2. **Four Metric Cards:**
   - **Payments on Time**: Shows percentage with color (green/yellow/red)
   - **Families Who Got Work**: Shows total households
   - **Average Days of Work**: Shows average days as number
   - **Performance Trend**: Shows arrow (up/down/stable) with color

3. **Data Freshness**: "Last updated" timestamp shown at bottom

4. **Trend Calculation**: Compare current vs previous month
   - If payment % increased by 5+ points: Upward arrow (green)
   - If payment % decreased by 5+ points: Downward arrow (red)
   - If change < 5 points: Horizontal line (gray)

### 5. Test Error Handling

1. **Non-existent District:**
   ```bash
   curl http://localhost:3001/api/performance/NonExistentDistrict
   ```
   - Should return 404 error with suggestions (if similar districts exist)

2. **Invalid Search:**
   - Type "xyz123" in search bar
   - Should show "No results found" or empty dropdown

### 6. Test All Sample Districts

Use this checklist to verify all districts work:

#### Uttar Pradesh (10)
- [ ] Agra
- [ ] Aligarh
- [ ] Bareilly
- [ ] Ghaziabad
- [ ] Gorakhpur
- [ ] Kanpur Nagar
- [ ] Lucknow
- [ ] Meerut
- [ ] Prayagraj
- [ ] Varanasi

#### Maharashtra (4)
- [ ] Ahmednagar
- [ ] Mumbai
- [ ] Nagpur
- [ ] **Pune** ← Problem statement

#### Karnataka (3)
- [ ] **Bangalore Urban** ← Problem statement (Bengaluru)
- [ ] Belgaum
- [ ] Mysuru

#### Tamil Nadu (3)
- [ ] Chennai
- [ ] Coimbatore
- [ ] Madurai

#### West Bengal (3)
- [ ] 24 Parganas North
- [ ] Howrah
- [ ] Kolkata

#### Gujarat (3)
- [ ] Ahmedabad
- [ ] Surat
- [ ] Vadodara

#### Rajasthan (3)
- [ ] Jaipur
- [ ] Jodhpur
- [ ] Udaipur

#### Bihar (2)
- [ ] Gaya
- [ ] Patna

#### Kerala (2)
- [ ] Kochi
- [ ] Thiruvananthapuram

#### Telangana (2)
- [ ] Hyderabad
- [ ] Warangal

## Performance Testing

### Response Times

Test that API responds within acceptable times:

```bash
# Time the districts endpoint
time curl -s http://localhost:3001/api/districts > /dev/null
# Should be < 1 second

# Time a performance endpoint
time curl -s http://localhost:3001/api/performance/Pune > /dev/null
# Should be < 1 second
```

### Multiple Concurrent Requests

```bash
# Test concurrent requests
for i in {1..10}; do
  curl -s http://localhost:3001/api/districts &
done
wait
```

All requests should succeed.

## Troubleshooting

### Database Not Initialized

If districts endpoint returns empty or error:

```bash
# Check if sample data was loaded
docker compose exec postgres psql -U postgres -d mgnrega -c "SELECT COUNT(*) FROM districts;"

# If count is 0, manually load sample data
docker compose exec postgres psql -U postgres -d mgnrega < backend/db/sample-data.sql
```

### Map Not Showing Markers

1. Check browser console for errors
2. Verify districts.geojson is accessible: http://localhost:3000/districts.geojson
3. Check network tab for failed requests

### Search Not Working

1. Check that backend is running: http://localhost:3001/api/health
2. Verify districts endpoint returns data: http://localhost:3001/api/districts
3. Check browser console for errors

### Performance Data Not Loading

1. Verify monthly_performance table has data:
   ```bash
   docker compose exec postgres psql -U postgres -d mgnrega -c "SELECT COUNT(*) FROM monthly_performance;"
   ```
2. Test API directly with curl
3. Check backend logs: `docker compose logs backend`

## Clean Slate Testing

To test database initialization from scratch:

```bash
# Stop all services
docker compose down

# Remove database volume
docker volume rm nrega_postgres_data

# Start services - database will reinitialize
docker compose up -d

# Wait for initialization
sleep 30

# Verify data loaded
docker compose exec postgres psql -U postgres -d mgnrega -c "SELECT COUNT(*) FROM districts;"
```

## Next Steps

Once testing is complete:

1. **Run ETL for More Data** (optional):
   ```bash
   docker compose --profile etl run --rm etl
   ```
   This will fetch actual data from government API for more districts.

2. **Add More Districts to GeoJSON** (optional):
   - Edit `frontend/public/districts.geojson`
   - Add coordinates for more districts
   - Rebuild frontend: `docker compose restart frontend`

3. **Monitor in Production**:
   - Set up ETL cron job for daily updates
   - Monitor API response times
   - Track database growth
   - Set up alerts for failures

## Success Criteria

✓ All 35 districts are searchable
✓ Pune and Bangalore Urban (Bengaluru) return data
✓ Map shows 35 district markers across India
✓ Clicking markers navigates to report cards
✓ Report cards display all metrics correctly
✓ Trend indicators work (comparing months)
✓ API response times < 1 second
✓ No errors in browser console
✓ No errors in backend logs
