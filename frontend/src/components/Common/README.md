# Common Components

This directory contains reusable UI components used throughout the MGNREGA Report Card application.

## Components

### LoadingSpinner

A simple, accessible loading indicator component.

**Props:**
- `size` (string, optional): Size of the spinner - 'small', 'medium' (default), or 'large'
- `message` (string, optional): Loading message to display below the spinner (default: 'Loading...')

**Usage:**
```jsx
import { LoadingSpinner } from '../components/Common';

// Basic usage
<LoadingSpinner />

// With custom size and message
<LoadingSpinner size="large" message="Fetching district data..." />

// Small spinner without message
<LoadingSpinner size="small" message="" />
```

**Accessibility Features:**
- Uses `role="status"` and `aria-live="polite"` for screen reader announcements
- Includes screen reader only text for the loading message
- Supports reduced motion preferences
- High contrast mode compatible

---

### ErrorMessage

A reusable error message component with optional retry functionality.

**Props:**
- `message` (string, optional): Error message to display (default: 'Something went wrong. Please try again.')
- `type` (string, optional): Type of message - 'error' (default), 'warning', or 'info'
- `onRetry` (function, optional): Callback function when retry button is clicked
- `retryText` (string, optional): Text for the retry button (default: 'Retry')
- `showRetry` (boolean, optional): Whether to show the retry button (default: true)

**Usage:**
```jsx
import { ErrorMessage } from '../components/Common';

// Basic error message
<ErrorMessage message="Unable to load district data." />

// With retry functionality
<ErrorMessage 
  message="Failed to fetch performance data."
  onRetry={() => fetchData()}
/>

// Warning message without retry
<ErrorMessage 
  type="warning"
  message="Data is older than 7 days."
  showRetry={false}
/>

// Info message
<ErrorMessage 
  type="info"
  message="Please select a district to view the report card."
  showRetry={false}
/>

// Custom retry button text
<ErrorMessage 
  message="Connection failed."
  onRetry={handleRetry}
  retryText="Try Again"
/>
```

**Accessibility Features:**
- Uses `role="alert"` and `aria-live="assertive"` for immediate screen reader announcements
- Proper focus management on retry button
- High contrast mode support
- Keyboard accessible
- Touch-friendly button sizing on mobile

---

## Global Styles

The application uses a comprehensive CSS custom properties (CSS variables) system defined in `src/index.css`. This provides:

### Color Palette
- Primary colors (blue)
- Success colors (green)
- Warning colors (yellow/orange)
- Error colors (red)
- Neutral colors (grayscale)
- Text colors with proper contrast ratios

### Typography
- Responsive font sizes
- Font weight utilities
- Line height options

### Spacing
- Consistent spacing scale (xs to 3xl)

### Accessibility Features
- High contrast mode support
- Reduced motion support
- Focus visible styles
- Screen reader utilities

### Responsive Design
- Mobile-first approach
- Breakpoints: 576px, 768px, 992px, 1200px
- Fluid typography and spacing

## Usage Examples

### Using in a Page Component

```jsx
import React, { useState, useEffect } from 'react';
import { LoadingSpinner, ErrorMessage } from '../components/Common';
import { fetchDistrictData } from '../services/api';

const DistrictPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await fetchDistrictData();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading district data..." />;
  }

  if (error) {
    return (
      <ErrorMessage 
        message={error}
        onRetry={loadData}
      />
    );
  }

  return (
    <div>
      {/* Render your data */}
    </div>
  );
};
```

## Design Principles

1. **Accessibility First**: All components follow WCAG 2.1 AA standards
2. **Mobile First**: Responsive design starts with mobile and scales up
3. **High Contrast**: Colors meet WCAG contrast requirements
4. **Reduced Motion**: Respects user's motion preferences
5. **Keyboard Navigation**: All interactive elements are keyboard accessible
6. **Screen Reader Support**: Proper ARIA labels and semantic HTML
