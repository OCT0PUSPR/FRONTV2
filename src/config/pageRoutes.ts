// =============================================
// pageRoutes.ts
// Mapping between routes and page_ids from database
// =============================================

/**
 * Maps frontend routes to page_ids from the pages table
 * This is used for CASL permission checking
 */
export const ROUTE_TO_PAGE_ID: Record<string, string> = {
  '/attributes': 'attributes',
  '/batch': 'batch',
  '/categories': 'categories',
  '/dashboard': 'dashboard',
  '/deliveries': 'deliveries',
  '/delivery-methods': 'delivery-methods',
  '/dropships': 'dropship', // Note: route is /dropships but page_id is 'dropship'
  '/internal': 'internal',
  '/inventory': 'inventory',
  '/landing-costs': 'landing-costs',
  '/locations': 'locations',
};

/**
 * Get page_id from route path
 */
export const getPageIdFromRoute = (route: string): string | null => {
  // Remove leading slash and normalize
  const normalizedRoute = route.startsWith('/') ? route : `/${route}`;
  return ROUTE_TO_PAGE_ID[normalizedRoute] || null;
};

/**
 * Get route from page_id
 */
export const getRouteFromPageId = (pageId: string): string | null => {
  const entry = Object.entries(ROUTE_TO_PAGE_ID).find(([_, id]) => id === pageId);
  return entry ? entry[0] : null;
};

