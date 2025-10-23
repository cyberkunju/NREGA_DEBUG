# Quick Build Guide

## Production Build

```bash
cd frontend
npm run build
```

## Test Build Locally

```bash
npx serve -s build
```

Open http://localhost:3000

## Verify Optimizations

### 1. Check Bundle Size
After build, check the output:
- Main bundle: Should be ~74 KB (gzipped)
- Map chunk: Should be ~45 KB (gzipped)
- Total initial: Should be ~79 KB

### 2. Verify Code Splitting
1. Open DevTools > Network
2. Load the app
3. Click "Show Map View"
4. Verify map chunk loads separately (838.chunk.js)

### 3. Verify Service Worker
1. Open DevTools > Application > Service Workers
2. Verify "mgnrega-v1" is registered
3. Check Cache Storage for cached assets

### 4. Verify localStorage Cache
1. Open DevTools > Application > Local Storage
2. Look for `mgnrega_districts` key
3. Reload page - districts should load instantly

## Environment Variables

### Development
```
REACT_APP_API_URL=http://localhost:3001/api
```

### Production
```
REACT_APP_API_URL=/api
GENERATE_SOURCEMAP=false
```

## Deploy to GCE VM

```bash
# 1. Build
npm run build

# 2. Copy to VM
gcloud compute scp --recurse build/* mgnrega-vm:/var/www/mgnrega-frontend/build/

# 3. Restart Nginx
gcloud compute ssh mgnrega-vm --command="sudo systemctl restart nginx"
```

## Troubleshooting

### Build Fails
- Check Node.js version (18+ required)
- Run `npm install` to update dependencies
- Clear cache: `rm -rf node_modules package-lock.json && npm install`

### Service Worker Not Registering
- Service workers only work on HTTPS or localhost
- Check browser console for errors
- Verify service-worker.js is in build output

### Cache Not Working
- Check localStorage is enabled in browser
- Verify API responses are successful
- Check browser console for cache errors

## Performance Targets

- ✅ Main bundle: < 200 KB (actual: 74 KB)
- ✅ Initial load: < 250 KB (actual: 79 KB)
- ✅ Lighthouse score: > 90 (expected)
- ✅ First Contentful Paint: < 2s on 3G

## Documentation

- `BUILD_CONFIG.md` - Build configuration details
- `CACHING_STRATEGY.md` - Caching implementation
- `BUILD_VERIFICATION.md` - Build verification report
- `PRODUCTION_BUILD_SUMMARY.md` - Complete summary
