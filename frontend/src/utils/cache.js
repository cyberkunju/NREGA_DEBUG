/**
 * Cache management utilities for MGNREGA Report Card
 */

const CACHE_KEYS = {
  DISTRICTS: 'mgnrega_districts',
  PERFORMANCE_PREFIX: 'mgnrega_performance_'
};

/**
 * Clear all application caches (localStorage and service worker)
 */
export const clearAllCaches = async () => {
  // Clear localStorage
  Object.values(CACHE_KEYS).forEach(key => {
    if (key.endsWith('_')) {
      // Clear all keys with this prefix
      Object.keys(localStorage).forEach(storageKey => {
        if (storageKey.startsWith(key)) {
          localStorage.removeItem(storageKey);
        }
      });
    } else {
      localStorage.removeItem(key);
    }
  });

  // Clear service worker caches
  if ('serviceWorker' in navigator && 'caches' in window) {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames.map(cacheName => caches.delete(cacheName))
    );
  }

  console.log('All caches cleared');
};

/**
 * Clear district list cache
 */
export const clearDistrictCache = () => {
  localStorage.removeItem(CACHE_KEYS.DISTRICTS);
  console.log('District cache cleared');
};

/**
 * Clear performance data cache for a specific district
 * @param {string} districtName - Name of the district
 */
export const clearPerformanceCache = (districtName) => {
  const key = `${CACHE_KEYS.PERFORMANCE_PREFIX}${districtName}`;
  localStorage.removeItem(key);
  console.log(`Performance cache cleared for ${districtName}`);
};

/**
 * Get cache statistics
 * @returns {Object} Cache statistics
 */
export const getCacheStats = () => {
  const stats = {
    districts: null,
    performance: [],
    totalSize: 0
  };

  // Check district cache
  const districtCache = localStorage.getItem(CACHE_KEYS.DISTRICTS);
  if (districtCache) {
    const data = JSON.parse(districtCache);
    stats.districts = {
      count: data.districts?.length || 0,
      age: Date.now() - data.timestamp,
      size: new Blob([districtCache]).size
    };
    stats.totalSize += stats.districts.size;
  }

  // Check performance caches
  Object.keys(localStorage).forEach(key => {
    if (key.startsWith(CACHE_KEYS.PERFORMANCE_PREFIX)) {
      const value = localStorage.getItem(key);
      const district = key.replace(CACHE_KEYS.PERFORMANCE_PREFIX, '');
      const data = JSON.parse(value);
      const size = new Blob([value]).size;
      
      stats.performance.push({
        district,
        age: Date.now() - data.timestamp,
        size
      });
      stats.totalSize += size;
    }
  });

  return stats;
};

/**
 * Check if localStorage is available and has space
 * @returns {boolean} True if localStorage is available
 */
export const isLocalStorageAvailable = () => {
  try {
    const test = '__localStorage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
};

export default {
  clearAllCaches,
  clearDistrictCache,
  clearPerformanceCache,
  getCacheStats,
  isLocalStorageAvailable
};
