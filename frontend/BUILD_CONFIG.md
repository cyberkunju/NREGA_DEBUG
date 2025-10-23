# Production Build Configuration

## Environment Variables

The production build is configured using environment variables in `.env.production`:

- `REACT_APP_API_URL=/api` - Uses relative path for API calls (proxied through Nginx)
- `GENERATE_SOURCEMAP=false` - Disables source maps for smaller bundle size

## Build Optimizations

Create React App automatically includes the following optimizations in production builds:

### 1. Code Minification
- JavaScript minification using Terser
- CSS minification using cssnano
- HTML minification

### 2. Tree Shaking
- Removes unused code from the final bundle
- Works automatically with ES6 imports

### 3. Code Splitting
- **MapView Component**: Lazy loaded using React.lazy() and Suspense
- Reduces initial bundle size by ~50KB (Leaflet library)
- Map loads only when user clicks "Show Map View"

### 4. Asset Optimization
- Images are optimized and inlined if < 10KB
- CSS is extracted into separate files
- Static assets are hashed for cache busting

### 5. Compression
- Nginx serves files with gzip compression
- Brotli compression can be enabled on Nginx for additional 15-20% size reduction

## Build Commands

```bash
# Production build
npm run build

# Analyze bundle size
npm run build:analyze
```

## Bundle Size Targets

- Main bundle: < 200KB (gzipped)
- Map chunk: < 150KB (gzipped, lazy loaded)
- Total initial load: < 250KB (gzipped)

## Performance Checklist

- [x] Environment variables configured
- [x] Code splitting enabled for MapView
- [x] Source maps disabled in production
- [x] Minification enabled (default in CRA)
- [x] Tree shaking enabled (default in CRA)
- [ ] Service worker for caching (Task 9.2)
- [ ] localStorage caching for districts (Task 9.2)
