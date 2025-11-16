// =============================================
// casl.tsx
// CASL Ability Context for RBAC
// =============================================

"use client"

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { Ability, AbilityBuilder, ForcedSubject } from '@casl/ability';
import { useAuth } from './auth';
import { API_CONFIG } from '../src/config/api';
import { buildApiUrl } from '../src/config/api';

// Define CASL actions
export type Actions = 'view' | 'edit' | 'execute' | 'manage';
export type Subjects = string | 'all'; // page_id or section_id

// Define ability type
export type AppAbility = Ability<[Actions, Subjects]>;

interface CaslContextType {
  ability: AppAbility;
  isLoading: boolean;
  refreshAbility: () => Promise<void>;
  loadPageSectionPermissions: (pageId: string) => Promise<void>;
  canViewPage: (pageId: string) => boolean;
  canViewSection: (sectionId: string) => boolean;
  canEditSection: (sectionId: string) => boolean;
  canExecuteSection: (sectionId: string) => boolean;
}

const CaslContext = createContext<CaslContextType | null>(null);

export const useCasl = () => {
  const context = useContext(CaslContext);
  if (!context) {
    throw new Error('useCasl must be used within CaslProvider');
  }
  return context;
};

export const CaslProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { partnerId, sessionId, isAuthenticated } = useAuth();
  const [ability, setAbility] = useState<AppAbility>(new Ability());
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [pagePermissions, setPagePermissions] = useState<Record<string, boolean>>({});
  const [sectionPermissions, setSectionPermissions] = useState<Record<string, { view: boolean; edit: boolean; execute: boolean }>>({});

  /**
   * Load user role from database
   */
  const loadUserRole = useCallback(async () => {
    if (!partnerId || !isAuthenticated) {
      setUserRole(null);
      return;
    }

    try {
      const response = await fetch(
        buildApiUrl(`/v1/security/user/${partnerId}/role`),
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Session-ID': sessionId || '',
          },
        }
      );

      const data = await response.json();
      if (data.success && data.role) {
        setUserRole(data.role);
      } else {
        setUserRole(null);
      }
    } catch (error) {
      console.error('Error loading user role:', error);
      setUserRole(null);
    }
  }, [partnerId, sessionId, isAuthenticated]);

  /**
   * Load page permissions for the user's role (optimized - single API call)
   */
  const loadPagePermissions = useCallback(async () => {
    if (!userRole || !isAuthenticated) {
      setPagePermissions({});
      return;
    }

    try {
      console.log('Loading all page permissions in one call...');
      const startTime = performance.now();
      
      // Use bulk endpoint to get all page permissions in one call
      const response = await fetch(
        buildApiUrl(`/v1/security/permissions/pages/all?role=${encodeURIComponent(userRole)}`),
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Session-ID': sessionId || '',
          },
        }
      );

      const data = await response.json();
      const endTime = performance.now();
      console.log(`Page permissions loaded in ${(endTime - startTime).toFixed(2)}ms`);

      if (data.success && data.permissions) {
        // Permissions map is already in the correct format: page_id -> has_access
        setPagePermissions(data.permissions);
        console.log(`Loaded permissions for ${Object.keys(data.permissions).length} pages`);
      } else {
        // If error, allow all by default (permissive)
        console.warn('Error loading page permissions, allowing all by default');
        setPagePermissions({});
      }
    } catch (error) {
      console.error('Error loading page permissions:', error);
      // Default to allowing all (permissive security)
      setPagePermissions({});
    }
  }, [userRole, sessionId, isAuthenticated]);

  /**
   * Load section permissions for the user's role
   * This loads all section permissions (called on initial load)
   */
  const loadSectionPermissions = useCallback(async () => {
    if (!userRole || !isAuthenticated) {
      setSectionPermissions({});
      return;
    }

    // For now, we'll load section permissions on-demand per page
    // This function is kept for future bulk loading if needed
    setSectionPermissions({});
  }, [userRole, isAuthenticated]);

  /**
   * Load all section permissions for a specific page
   * This is called when a page is accessed to preload all section permissions
   */
  const loadPageSectionPermissions = useCallback(async (pageId: string) => {
    if (!userRole || !isAuthenticated || !pageId) {
      return;
    }

    try {
      console.log(`Loading section permissions for page: ${pageId}`);
      
      // First, get all sections for this page
      const sectionsResponse = await fetch(
        buildApiUrl(`/v1/security/sections/page/${pageId}`),
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Session-ID': sessionId || '',
          },
        }
      );

      const sectionsData = await sectionsResponse.json();
      if (!sectionsData.success || !Array.isArray(sectionsData.sections)) {
        console.warn(`No sections found for page ${pageId}`);
        return;
      }

      const sections = sectionsData.sections;
      console.log(`Found ${sections.length} sections for page ${pageId}`);

      // Load permissions for all sections in parallel
      const permissionPromises = sections.map(async (section: any) => {
        try {
          const response = await fetch(
            buildApiUrl(`/v1/security/permissions/section/${section.section_id}`),
            {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                'X-Session-ID': sessionId || '',
              },
            }
          );

          const data = await response.json();
          if (data.success && Array.isArray(data.permissions)) {
            if (data.permissions.length > 0) {
              // Find permission for user's role
              const perm = data.permissions.find(
                (p: any) => String(p.role_id) === String(userRole)
              );

              return {
                sectionId: section.section_id,
                permissions: {
                  view: perm?.can_view === 1 || perm?.can_view === true || false,
                  edit: perm?.can_edit === 1 || perm?.can_edit === true || false,
                  execute: perm?.can_execute === 1 || perm?.can_execute === true || false,
                },
              };
            } else {
              // No permissions set - allow by default (permissive)
              return {
                sectionId: section.section_id,
                permissions: {
                  view: true,
                  edit: true,
                  execute: true,
                },
              };
            }
          } else {
            // Error or no permissions - allow by default (permissive)
            return {
              sectionId: section.section_id,
              permissions: {
                view: true,
                edit: true,
                execute: true,
              },
            };
          }
        } catch (error) {
          console.error(`Error loading permission for section ${section.section_id}:`, error);
          // On error, allow by default (permissive)
          return {
            sectionId: section.section_id,
            permissions: {
              view: true,
              edit: true,
              execute: true,
            },
          };
        }
      });

      const results = await Promise.all(permissionPromises);
      
      // Update section permissions state
      const newPermissions: Record<string, { view: boolean; edit: boolean; execute: boolean }> = {};
      results.forEach((result) => {
        newPermissions[result.sectionId] = result.permissions;
      });

      setSectionPermissions((prev) => ({
        ...prev,
        ...newPermissions,
      }));

      console.log(`Loaded permissions for ${Object.keys(newPermissions).length} sections`);
      
      // Rebuild ability with new section permissions
      // Note: buildAbility will be called via useEffect when sectionPermissions changes
    } catch (error) {
      console.error(`Error loading section permissions for page ${pageId}:`, error);
    }
  }, [userRole, sessionId, isAuthenticated]);

  /**
   * Build CASL ability rules based on permissions
   * 
   * Permissive by default:
   * - If no permissions set for a page → allow access
   * - If permissions set → only allow if user's role is in the allowed list
   */
  const buildAbility = useCallback(() => {
    const { can, cannot, build } = new AbilityBuilder<AppAbility>(Ability);

    if (!userRole) {
      // No role = allow all (permissive - let auth handle authentication)
      // We'll allow by default, but this should rarely happen if auth is working
      setAbility(build());
      return;
    }

    // Add page-level permissions
    // If canView is true → grant permission
    // If canView is false → deny permission (explicitly set to deny)
    Object.entries(pagePermissions).forEach(([pageId, canView]) => {
      if (canView) {
        can('view', pageId);
      } else {
        // Only explicitly deny if permissions were set and user's role is not allowed
        cannot('view', pageId);
      }
    });

    // Note: Pages not in pagePermissions are allowed by default (permissive)
    // CASL will return true for can('view', pageId) if no rule exists

    // Add section permissions (will be loaded on-demand)
    Object.entries(sectionPermissions).forEach(([sectionId, perms]) => {
      if (perms.view) {
        can('view', sectionId);
      } else {
        // Only deny if permissions were explicitly set and user's role is not allowed
        cannot('view', sectionId);
      }
      if (perms.edit) {
        can('edit', sectionId);
      } else {
        cannot('edit', sectionId);
      }
      if (perms.execute) {
        can('execute', sectionId);
      } else {
        cannot('execute', sectionId);
      }
    });

    const builtAbility = build();
    setAbility(builtAbility);
    console.log('CASL Ability built (permissive mode):', {
      userRole,
      pagePermissionsCount: Object.keys(pagePermissions).length,
      sectionPermissionsCount: Object.keys(sectionPermissions).length,
      rules: builtAbility.rules,
    });
  }, [userRole, pagePermissions, sectionPermissions]);

  /**
   * Refresh ability by reloading permissions
   */
  const refreshAbility = useCallback(async () => {
    setIsLoading(true);
    await loadUserRole();
    await loadPagePermissions();
    await loadSectionPermissions();
    setIsLoading(false);
  }, [loadUserRole, loadPagePermissions, loadSectionPermissions]);

  /**
   * Load section permissions for a specific section
   */
  const loadSectionPermission = useCallback(async (sectionId: string) => {
    if (!userRole || !isAuthenticated || sectionPermissions[sectionId]) {
      return; // Already loaded or no role
    }

    try {
      const response = await fetch(
        buildApiUrl(`/v1/security/permissions/section/${sectionId}`),
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Session-ID': sessionId || '',
          },
        }
      );

      const data = await response.json();
      if (data.success && Array.isArray(data.permissions)) {
        // Check if permissions are explicitly set (array has items)
        if (data.permissions.length > 0) {
          const perm = data.permissions.find(
            (p: any) => String(p.role_id) === String(userRole)
          );

          setSectionPermissions((prev) => ({
            ...prev,
            [sectionId]: {
              view: perm?.can_view === 1 || perm?.can_view === true || false,
              edit: perm?.can_edit === 1 || perm?.can_edit === true || false,
              execute: perm?.can_execute === 1 || perm?.can_execute === true || false,
            },
          }));
        } else {
          // No permissions set - allow by default (permissive)
          setSectionPermissions((prev) => ({
            ...prev,
            [sectionId]: {
              view: true,
              edit: true,
              execute: true,
            },
          }));
        }

        // Rebuild ability with new section permission
        buildAbility();
      } else {
        // Error or no permissions - allow by default (permissive)
        setSectionPermissions((prev) => ({
          ...prev,
          [sectionId]: {
            view: true,
            edit: true,
            execute: true,
          },
        }));
        buildAbility();
      }
    } catch (error) {
      console.error(`Error loading section permission for ${sectionId}:`, error);
    }
  }, [userRole, sessionId, isAuthenticated, sectionPermissions, buildAbility]);

  // Initial load - start loading immediately, don't block UI
  useEffect(() => {
    if (isAuthenticated) {
      // Start loading in background, don't wait for it
      setIsLoading(true);
      refreshAbility().finally(() => {
        setIsLoading(false);
      });
    } else {
      setAbility(new Ability());
      setIsLoading(false);
    }
  }, [isAuthenticated, refreshAbility]);

  // Rebuild ability when permissions change
  useEffect(() => {
    if (userRole !== null) {
      buildAbility();
    }
  }, [userRole, pagePermissions, sectionPermissions, buildAbility]);

  // Helper functions
  const canViewPage = useCallback((pageId: string) => {
    // If still loading, return true (allow until we know - permissive)
    if (isLoading) {
      return true;
    }
    
    // If no user role, allow access (permissive - let auth handle authentication)
    if (!userRole) {
      return true;
    }
    
    // Check if page is in permissions
    if (!(pageId in pagePermissions)) {
      // Page not loaded yet or doesn't exist - allow by default (permissive security)
      // This means: if admin hasn't configured permissions, everyone can access
      return true;
    }
    
    // Use CASL ability to check
    // If permissions were explicitly set, CASL will enforce them
    // If no permissions were set, pagePermissions[pageId] will be true (from loadPagePermissions)
    return ability.can('view', pageId);
  }, [ability, isLoading, userRole, pagePermissions]);

  const canViewSection = useCallback((sectionId: string) => {
    // Load permission if not already loaded
    if (!sectionPermissions[sectionId]) {
      loadSectionPermission(sectionId);
      // Return true while loading (permissive - allow until we know)
      return true;
    }
    // If section has explicit permissions, check them
    // If no permissions set, CASL will return true (permissive)
    return ability.can('view', sectionId);
  }, [ability, sectionPermissions, loadSectionPermission]);

  const canEditSection = useCallback((sectionId: string) => {
    if (!sectionPermissions[sectionId]) {
      loadSectionPermission(sectionId);
      // Return true while loading (permissive - allow until we know)
      return true;
    }
    // If section has explicit permissions, check them
    // If no permissions set, CASL will return true (permissive)
    return ability.can('edit', sectionId);
  }, [ability, sectionPermissions, loadSectionPermission]);

  const canExecuteSection = useCallback((sectionId: string) => {
    if (!sectionPermissions[sectionId]) {
      loadSectionPermission(sectionId);
      // Return true while loading (permissive - allow until we know)
      return true;
    }
    // If section has explicit permissions, check them
    // If no permissions set, CASL will return true (permissive)
    return ability.can('execute', sectionId);
  }, [ability, sectionPermissions, loadSectionPermission]);

  const value = useMemo(() => ({
    ability,
    isLoading,
    refreshAbility,
    loadPageSectionPermissions,
    canViewPage,
    canViewSection,
    canEditSection,
    canExecuteSection,
  }), [ability, isLoading, refreshAbility, loadPageSectionPermissions, canViewPage, canViewSection, canEditSection, canExecuteSection]);

  return (
    <CaslContext.Provider value={value}>
      {children}
    </CaslContext.Provider>
  );
};

