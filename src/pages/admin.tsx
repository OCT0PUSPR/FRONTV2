// =============================================
// admin.tsx
// Admin page for managing page security and personalization
// =============================================

"use client"

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/theme';
import { useAuth } from '../../context/auth';
import { buildApiUrl } from '../config/api';
import { 
  Settings, 
  Edit, 
  Shield, 
  Palette, 
  Search, 
  X, 
  Save,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ChevronRight,
  Layers,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { Card, CardContent } from '../../@/components/ui/card';
import { Button } from '../../@/components/ui/button';
import { Input } from '../../@/components/ui/input';

interface Page {
  page_id: string;
  page_name: string;
  page_route: string;
  description: string;
  is_active: boolean;
}

interface Role {
  id: number;
  name: string;
  category: string;
  description: string;
  user_count: number;
}

interface PagePermission {
  permission_id: number;
  page_id: string;
  role_id: number;
  can_view: boolean;
}

interface Section {
  section_id: string;
  page_id: string;
  section_type: string;
  section_name: string;
  parent_section_id: string | null;
  display_order: number;
}

export default function AdminPage() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { sessionId, partnerId } = useAuth();
  const [pages, setPages] = useState<Page[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [selectedPage, setSelectedPage] = useState<Page | null>(null);
  const [pagePermissions, setPagePermissions] = useState<PagePermission[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  
  const [editorModalOpen, setEditorModalOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<Page | null>(null);

  useEffect(() => {
    loadPages();
    loadRoles();
  }, [sessionId]);

  const loadPages = async () => {
    try {
      setLoading(true);
      const response = await fetch(buildApiUrl('/v1/security/pages'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': sessionId || '',
        },
      });
      const data = await response.json();
      if (data.success && Array.isArray(data.pages)) {
        setPages(data.pages);
      }
    } catch (error) {
      console.error('Error loading pages:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRoles = async () => {
    try {
      const response = await fetch(buildApiUrl('/v1/security/roles'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': sessionId || '',
        },
      });
      
      const data = await response.json();
      if (Array.isArray(data.roles)) {
        setRoles(data.roles);
      } else {
        setRoles([]);
      }
    } catch (error) {
      console.error('Error loading roles:', error);
      setRoles([]);
    }
  };

  const handleOpenSettings = async (page: Page) => {
    setSelectedPage(page);
    setSettingsModalOpen(true);
    
    try {
      const response = await fetch(
        buildApiUrl(`/v1/security/permissions/page/${page.page_id}`),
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
        setPagePermissions(data.permissions);
        const allowedRoles = data.permissions
          .filter((p: PagePermission) => p.can_view)
          .map((p: PagePermission) => p.role_id);
        setSelectedRoles(allowedRoles);
      } else {
        setPagePermissions([]);
        setSelectedRoles([]);
      }
    } catch (error) {
      console.error('Error loading page permissions:', error);
      setPagePermissions([]);
      setSelectedRoles([]);
    }
  };

  const handleSavePagePermissions = async () => {
    if (!selectedPage || !sessionId) return;

    try {
      const rolePermissions = roles.map((role) => ({
        role_id: String(role.id),
        can_view: selectedRoles.includes(String(role.id)),
      }));

      const response = await fetch(
        buildApiUrl('/v1/security/permissions/page'),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Session-ID': sessionId || '',
          },
          body: JSON.stringify({
            page_id: selectedPage.page_id,
            role_permissions: rolePermissions,
            admin_user_id: partnerId || 1,
          }),
        }
      );

      const data = await response.json();
      if (data.success) {
        setSettingsModalOpen(false);
        setSelectedPage(null);
        await loadPages();
      } else {
        alert('Failed to save permissions: ' + (data.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error saving page permissions:', error);
      alert('Error saving permissions');
    }
  };

  const handleOpenEditor = (page: Page) => {
    setEditingPage(page);
    setEditorModalOpen(true);
  };

  const filteredPages = useMemo(() => {
    if (!searchQuery) return pages;
    const query = searchQuery.toLowerCase();
    return pages.filter(
      (page) =>
        page.page_name.toLowerCase().includes(query) ||
        page.page_id.toLowerCase().includes(query) ||
        (page.description && page.description.toLowerCase().includes(query))
    );
  }, [pages, searchQuery]);

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#FFFFFF',
      padding: '2rem 2rem 4rem'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <div style={{ 
              padding: '0.625rem', 
              background: '#5268ED', 
              borderRadius: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Shield size={24} color="#FFFFFF" />
            </div>
            <div>
              <h1 style={{ 
                fontSize: '1.875rem', 
                fontWeight: 700, 
                color: '#0f172a',
                margin: 0,
                lineHeight: 1.2
              }}>
                {t('Page Security & Personalization')}
              </h1>
              <p style={{ 
                fontSize: '0.875rem', 
                color: '#64748b',
                margin: '0.25rem 0 0 0'
              }}>
                {t('Manage page access permissions and visual customization')}
              </p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div style={{ 
          marginBottom: '1.5rem',
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '0.75rem',
          padding: '0.75rem'
        }}>
          <div style={{ position: 'relative' }}>
            <Search
              size={18}
              style={{
                position: 'absolute',
                left: '0.875rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#94a3b8',
              }}
            />
            <Input
              placeholder={t('Search pages...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                paddingLeft: '2.5rem',
                height: '2.5rem',
                fontSize: '0.875rem',
                border: 'none',
                borderRadius: '0.5rem',
                background: '#f8fafc',
                color: '#0f172a',
              }}
            />
          </div>
        </div>

        {/* Pages List */}
        {loading ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '3rem', 
            color: '#64748b',
            background: '#ffffff',
            borderRadius: '0.75rem',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ fontSize: '0.9375rem', fontWeight: 500 }}>{t('Loading pages...')}</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {filteredPages.map((page) => (
              <div
                key={page.page_id}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '0.75rem',
                  padding: '1rem 1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(82, 104, 237, 0.1)';
                  e.currentTarget.style.borderColor = '#5268ED';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                }}
              >
                {/* Icon */}
                <div style={{
                  padding: '0.625rem',
                  background: '#f1f5f9',
                  borderRadius: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Layers size={20} color="#5268ED" />
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                    <h3 style={{ 
                      fontSize: '0.9375rem', 
                      fontWeight: 600, 
                      color: '#0f172a',
                      margin: 0
                    }}>
                      {page.page_name}
                    </h3>
                    {page.is_active ? (
                      <span style={{
                        fontSize: '0.6875rem',
                        padding: '0.125rem 0.5rem',
                        borderRadius: '0.375rem',
                        background: '#dcfce7',
                        color: '#166534',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}>
                        <CheckCircle2 size={12} />
                        {t('Active')}
                      </span>
                    ) : (
                      <span style={{
                        fontSize: '0.6875rem',
                        padding: '0.125rem 0.5rem',
                        borderRadius: '0.375rem',
                        background: '#fee2e2',
                        color: '#991b1b',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}>
                        <XCircle size={12} />
                        {t('Inactive')}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <p style={{ 
                      fontSize: '0.8125rem', 
                      color: '#64748b',
                      margin: 0
                    }}>
                      {page.description || t('No description')}
                    </p>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      color: '#94a3b8',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}>
                      <ChevronRight size={12} />
                      {page.page_route}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenSettings(page);
                    }}
                    style={{
                      background: '#0f172a',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '0.5rem 1rem',
                      borderRadius: '0.5rem',
                      fontWeight: 500,
                      fontSize: '0.8125rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.375rem',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#1e293b';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#0f172a';
                    }}
                  >
                    <Settings size={14} />
                    {t('Settings')}
                  </Button>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenEditor(page);
                    }}
                    style={{
                      background: '#5268ED',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '0.5rem 1rem',
                      borderRadius: '0.5rem',
                      fontWeight: 500,
                      fontSize: '0.8125rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.375rem',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#3d52d5';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#5268ED';
                    }}
                  >
                    <Edit size={14} />
                    {t('Edit Fields')}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredPages.length === 0 && !loading && (
          <div style={{ 
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            padding: '3rem',
            textAlign: 'center',
            borderRadius: '0.75rem'
          }}>
            <p style={{ color: '#64748b', fontSize: '0.9375rem', margin: 0 }}>{t('No pages found')}</p>
          </div>
        )}
      </div>

      {/* Modals */}
      {settingsModalOpen && selectedPage && (
        <PageSettingsModal
          page={selectedPage}
          roles={roles}
          selectedRoles={selectedRoles}
          onRolesChange={setSelectedRoles}
          onSave={handleSavePagePermissions}
          onClose={() => {
            setSettingsModalOpen(false);
            setSelectedPage(null);
            setSelectedRoles([]);
          }}
          colors={colors}
          t={t}
        />
      )}

      {editorModalOpen && editingPage && (
        <PageEditorModal
          page={editingPage}
          roles={roles}
          sessionId={sessionId || ''}
          onClose={() => {
            setEditorModalOpen(false);
            setEditingPage(null);
          }}
          colors={colors}
          t={t}
        />
      )}
    </div>
  );
}

// Page Settings Modal Component
interface PageSettingsModalProps {
  page: Page;
  roles: Role[];
  selectedRoles: string[];
  onRolesChange: (roles: string[]) => void;
  onSave: () => void;
  onClose: () => void;
  colors: any;
  t: (key: string) => string;
}

function PageSettingsModal({
  page,
  roles,
  selectedRoles,
  onRolesChange,
  onSave,
  onClose,
  colors,
  t,
}: PageSettingsModalProps) {
  const toggleRole = (roleId: string | number) => {
    const roleIdStr = String(roleId);
    if (selectedRoles.includes(roleIdStr)) {
      onRolesChange(selectedRoles.filter((id) => id !== roleIdStr));
    } else {
      onRolesChange([...selectedRoles, roleIdStr]);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1.5rem',
        backdropFilter: 'blur(4px)',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: '1rem',
          width: '100%',
          maxWidth: '540px',
          maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '1.5rem',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#0f172a', margin: '0 0 0.25rem 0' }}>
              {t('Page Settings')}
            </h2>
            <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0 }}>{page.page_name}</p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '0.375rem',
              borderRadius: '0.375rem',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#f1f5f9'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <X size={20} color="#64748b" />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '1.5rem' }}>
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0f172a', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Shield size={16} color="#5268ED" />
              {t('Select roles that can view this page')}
            </h3>
            {roles.length === 0 ? (
              <div style={{ 
                padding: '1.5rem', 
                textAlign: 'center', 
                background: '#f8fafc', 
                border: '1px dashed #cbd5e1', 
                borderRadius: '0.5rem',
                color: '#64748b' 
              }}>
                <p style={{ margin: '0 0 0.5rem 0', fontWeight: 500, color: '#0f172a', fontSize: '0.875rem' }}>
                  {t('No roles found')}
                </p>
                <p style={{ fontSize: '0.8125rem', margin: 0 }}>
                  {t('Make sure users have roles assigned in the res_users.role column')}
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {roles.map((role) => {
                  const isSelected = selectedRoles.includes(String(role.id));
                  return (
                    <label
                      key={role.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '0.75rem',
                        borderRadius: '0.5rem',
                        border: `1px solid ${isSelected ? '#5268ED' : '#e2e8f0'}`,
                        background: isSelected ? '#eff6ff' : '#ffffff',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                      onClick={() => toggleRole(role.id)}
                      onMouseEnter={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.borderColor = '#cbd5e1';
                          e.currentTarget.style.background = '#f8fafc';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSelected) {
                          e.currentTarget.style.borderColor = '#e2e8f0';
                          e.currentTarget.style.background = '#ffffff';
                        }
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleRole(role.id)}
                        style={{ accentColor: '#5268ED', width: '1rem', height: '1rem', cursor: 'pointer' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500, color: '#0f172a', fontSize: '0.875rem' }}>{role.name}</div>
                        {role.description && (
                          <div style={{ fontSize: '0.8125rem', color: '#64748b', marginTop: '0.125rem' }}>{role.description}</div>
                        )}
                      </div>
                      {isSelected ? (
                        <Eye size={18} color="#5268ED" />
                      ) : (
                        <EyeOff size={18} color="#94a3b8" />
                      )}
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '1rem 1.5rem',
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.75rem',
            background: '#f8fafc'
          }}
        >
          <Button
            onClick={onClose}
            style={{
              padding: '0.5rem 1rem',
              border: '1px solid #e2e8f0',
              background: '#ffffff',
              color: '#0f172a',
              borderRadius: '0.5rem',
              fontWeight: 500,
              fontSize: '0.875rem',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#ffffff'}
          >
            {t('Cancel')}
          </Button>
          <Button
            onClick={onSave}
            style={{
              padding: '0.5rem 1rem',
              background: '#5268ED',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '0.5rem',
              fontWeight: 500,
              fontSize: '0.875rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#3d52d5'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#5268ED'}
          >
            <Save size={14} />
            {t('Save')}
          </Button>
        </div>
      </div>
    </div>
  );
}

// Import page components (keep existing imports)
import AttributesPage from '../attributes';
import BatchTransfersPage from '../batch';
import ProductCategoriesPage from '../categories';
import DashboardPage from '../dashboard';
import TransferDeliveriesPage from '../deliveries';
import DeliveryMethodsPage from '../deliveryMethods';
import DropshipsPage from '../dropship';
import InternalTransfersPage from '../internal';
import Inventory from '../inventory';
import LandedCostsPage from '../landing-costs';
import LocationsPage from '../locations';

const PAGE_COMPONENTS: Record<string, React.ComponentType<any>> = {
  'attributes': AttributesPage,
  'batch': BatchTransfersPage,
  'categories': ProductCategoriesPage,
  'dashboard': DashboardPage,
  'deliveries': TransferDeliveriesPage,
  'delivery-methods': DeliveryMethodsPage,
  'dropship': DropshipsPage,
  'internal': InternalTransfersPage,
  'inventory': Inventory,
  'landing-costs': LandedCostsPage,
  'locations': LocationsPage,
};

// Section Editor Sidebar Component
interface SectionEditorSidebarProps {
  section: Section;
  roles: Role[];
  sessionId: string;
  onClose: () => void;
  onSave: () => void;
  colors: any;
  t: (key: string) => string;
}

function SectionEditorSidebar({
  section,
  roles,
  sessionId,
  onClose,
  onSave,
  colors,
  t,
}: SectionEditorSidebarProps) {
  const [styles, setStyles] = useState({
    background_color: '',
    text_color: '',
    border_color: '',
    border_width: 1,
    border_radius: 0,
  });
  const [sectionPermissions, setSectionPermissions] = useState<any[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    loadSectionData();
  }, [section.section_id, sessionId, theme]);

  const loadSectionData = async () => {
    try {
      setLoading(true);
      
      const stylesResponse = await fetch(
        buildApiUrl(`/v1/personalization/styles/${section.section_id}?theme=${theme}`),
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Session-ID': sessionId,
          },
        }
      );
      const stylesData = await stylesResponse.json();
      if (stylesData.success && stylesData.styles) {
        const styleObj = Array.isArray(stylesData.styles) ? stylesData.styles[0] : stylesData.styles;
        setStyles({
          background_color: styleObj.background_color || '',
          text_color: styleObj.text_color || '',
          border_color: styleObj.border_color || '',
          border_width: styleObj.border_width || 1,
          border_radius: styleObj.border_radius || 0,
        });
      }

      const permResponse = await fetch(
        buildApiUrl(`/v1/security/permissions/section/${section.section_id}`),
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Session-ID': sessionId,
          },
        }
      );
      const permData = await permResponse.json();
      if (permData.success && Array.isArray(permData.permissions)) {
        setSectionPermissions(permData.permissions);
        const allowedRoles = permData.permissions
          .filter((p: any) => p.can_view)
          .map((p: any) => String(p.role_id));
        setSelectedRoles(allowedRoles);
      }
    } catch (error) {
      console.error('Error loading section data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      await fetch(buildApiUrl('/v1/personalization/styles'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': sessionId,
        },
        body: JSON.stringify({
          section_id: section.section_id,
          theme,
          ...styles,
        }),
      });

      const rolePermissions = roles.map((role) => ({
        role_id: String(role.id),
        can_view: selectedRoles.includes(String(role.id)),
        can_edit: selectedRoles.includes(String(role.id)),
        can_execute: section.section_type === 'button' ? selectedRoles.includes(String(role.id)) : false,
      }));

      await fetch(buildApiUrl('/v1/security/permissions/section'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': sessionId,
        },
        body: JSON.stringify({
          section_id: section.section_id,
          role_permissions: rolePermissions,
          admin_user_id: 1,
        }),
      });

      onSave();
    } catch (error) {
      console.error('Error saving section data:', error);
      alert('Error saving changes');
    }
  };

  const toggleRole = (roleId: string | number) => {
    const roleIdStr = String(roleId);
    if (selectedRoles.includes(roleIdStr)) {
      setSelectedRoles(selectedRoles.filter((id) => id !== roleIdStr));
    } else {
      setSelectedRoles([...selectedRoles, roleIdStr]);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#ffffff' }}>
      {/* Header */}
      <div
        style={{
          padding: '1rem',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#FFFFFF'
        }}
      >
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.125rem' }}>
            {section.section_name}
          </h3>
          <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>
            {section.section_type} • {section.section_id}
          </p>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            padding: '0.375rem',
            borderRadius: '0.375rem',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = '#f1f5f9'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
        >
          <X size={18} color="#64748b" />
        </button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', padding: '1rem' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b', fontSize: '0.875rem' }}>
            {t('Loading...')}
          </div>
        ) : (
          <>
            {/* Theme Selector */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.5rem' }}>
                {t('Theme')}
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {(['light', 'dark'] as const).map((themeOption) => (
                  <button
                    key={themeOption}
                    onClick={() => setTheme(themeOption)}
                    style={{
                      flex: 1,
                      padding: '0.5rem',
                      borderRadius: '0.375rem',
                      border: `1px solid ${theme === themeOption ? '#5268ED' : '#e2e8f0'}`,
                      background: theme === themeOption ? '#eff6ff' : '#ffffff',
                      color: theme === themeOption ? '#5268ED' : '#64748b',
                      fontWeight: 500,
                      fontSize: '0.8125rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    {themeOption.charAt(0).toUpperCase() + themeOption.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Styles Section */}
            <div style={{ marginBottom: '1.25rem' }}>
              <h4 style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                <Palette size={14} color="#5268ED" />
                {t('Styles')}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 500, color: '#64748b', marginBottom: '0.375rem' }}>
                    {t('Background Color')}
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="color"
                      value={styles.background_color || '#ffffff'}
                      onChange={(e) => setStyles({ ...styles, background_color: e.target.value })}
                      style={{ width: '36px', height: '36px', border: '1px solid #e2e8f0', borderRadius: '0.375rem', cursor: 'pointer' }}
                    />
                    <input
                      type="text"
                      value={styles.background_color}
                      onChange={(e) => setStyles({ ...styles, background_color: e.target.value })}
                      placeholder="#FFFFFF"
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        border: '1px solid #e2e8f0',
                        borderRadius: '0.375rem',
                        background: '#ffffff',
                        color: '#0f172a',
                        fontSize: '0.8125rem',
                      }}
                    />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 500, color: '#64748b', marginBottom: '0.375rem' }}>
                    {t('Text Color')}
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="color"
                      value={styles.text_color || '#000000'}
                      onChange={(e) => setStyles({ ...styles, text_color: e.target.value })}
                      style={{ width: '36px', height: '36px', border: '1px solid #e2e8f0', borderRadius: '0.375rem', cursor: 'pointer' }}
                    />
                    <input
                      type="text"
                      value={styles.text_color}
                      onChange={(e) => setStyles({ ...styles, text_color: e.target.value })}
                      placeholder="#000000"
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        border: '1px solid #e2e8f0',
                        borderRadius: '0.375rem',
                        background: '#ffffff',
                        color: '#0f172a',
                        fontSize: '0.8125rem',
                      }}
                    />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 500, color: '#64748b', marginBottom: '0.375rem' }}>
                    {t('Border Color')}
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="color"
                      value={styles.border_color || '#e6e6e6'}
                      onChange={(e) => setStyles({ ...styles, border_color: e.target.value })}
                      style={{ width: '36px', height: '36px', border: '1px solid #e2e8f0', borderRadius: '0.375rem', cursor: 'pointer' }}
                    />
                    <input
                      type="text"
                      value={styles.border_color}
                      onChange={(e) => setStyles({ ...styles, border_color: e.target.value })}
                      placeholder="#E6E6E6"
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        border: '1px solid #e2e8f0',
                        borderRadius: '0.375rem',
                        background: '#ffffff',
                        color: '#0f172a',
                        fontSize: '0.8125rem',
                      }}
                    />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 500, color: '#64748b', marginBottom: '0.375rem' }}>
                      {t('Border Width')}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={styles.border_width}
                      onChange={(e) => setStyles({ ...styles, border_width: parseInt(e.target.value) || 0 })}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid #e2e8f0',
                        borderRadius: '0.375rem',
                        background: '#ffffff',
                        color: '#0f172a',
                        fontSize: '0.8125rem',
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 500, color: '#64748b', marginBottom: '0.375rem' }}>
                      {t('Border Radius')}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={styles.border_radius}
                      onChange={(e) => setStyles({ ...styles, border_radius: parseInt(e.target.value) || 0 })}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid #e2e8f0',
                        borderRadius: '0.375rem',
                        background: '#ffffff',
                        color: '#0f172a',
                        fontSize: '0.8125rem',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Permissions Section */}
            <div>
              <h4 style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                <Shield size={14} color="#5268ED" />
                {t('Permissions')}
              </h4>
              {roles.length === 0 ? (
                <div style={{ 
                  padding: '1rem', 
                  textAlign: 'center', 
                  background: '#f8fafc', 
                  border: '1px dashed #cbd5e1', 
                  borderRadius: '0.375rem',
                  color: '#64748b' 
                }}>
                  <p style={{ margin: '0 0 0.25rem 0', fontWeight: 500, color: '#0f172a', fontSize: '0.8125rem' }}>
                    {t('No roles found')}
                  </p>
                  <p style={{ fontSize: '0.75rem', margin: 0 }}>
                    {t('Make sure users have roles assigned')}
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '300px', overflow: 'auto' }}>
                  {roles.map((role) => {
                    const isSelected = selectedRoles.includes(String(role.id));
                    return (
                      <label
                        key={role.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.625rem',
                          borderRadius: '0.375rem',
                          border: `1px solid ${isSelected ? '#5268ED' : '#e2e8f0'}`,
                          background: isSelected ? '#eff6ff' : '#ffffff',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                        }}
                        onClick={() => toggleRole(role.id)}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRole(role.id)}
                          style={{ accentColor: '#5268ED', width: '0.875rem', height: '0.875rem', cursor: 'pointer' }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 500, color: '#0f172a', fontSize: '0.8125rem' }}>{role.name}</div>
                          {role.description && (
                            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.125rem' }}>{role.description}</div>
                          )}
                        </div>
                        {isSelected ? (
                          <Unlock size={14} color="#5268ED" />
                        ) : (
                          <Lock size={14} color="#94a3b8" />
                        )}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <div
        style={{
          padding: '0.75rem 1rem',
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '0.5rem',
          background: '#FFFFFF'
        }}
      >
        <Button
          onClick={onClose}
          style={{
            padding: '0.5rem 0.875rem',
            border: '1px solid #e2e8f0',
            background: '#ffffff',
            color: '#0f172a',
            borderRadius: '0.375rem',
            fontWeight: 500,
            fontSize: '0.8125rem',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          {t('Cancel')}
        </Button>
        <Button
          onClick={handleSave}
          style={{
            padding: '0.5rem 0.875rem',
            background: '#5268ED',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '0.375rem',
            fontWeight: 500,
            fontSize: '0.8125rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.375rem',
            transition: 'all 0.2s',
          }}
        >
          <Save size={14} />
          {t('Save')}
        </Button>
      </div>
    </div>
  );
}

// CASL Debug Wrapper to check if CASL is working and provide admin bypass
function CaslDebugWrapper({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Add a global flag to indicate we're in admin mode
    (window as any).__ADMIN_MODE__ = true;
    console.log('CaslDebugWrapper - Admin mode enabled, CASL checks should be bypassed');
    
    return () => {
      (window as any).__ADMIN_MODE__ = false;
    };
  }, []);
  
  return <>{children}</>;
}

// Page Wrapper Component for debugging and ensuring proper rendering
function PageWrapper({ children }: { children: React.ReactNode }) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (wrapperRef.current) {
      console.log('PageWrapper - Component mounted, checking content...');
      const hasContent = wrapperRef.current.children.length > 0 || wrapperRef.current.textContent?.trim();
      console.log('PageWrapper - Has content:', hasContent);
      console.log('PageWrapper - Element dimensions:', {
        width: wrapperRef.current.offsetWidth,
        height: wrapperRef.current.offsetHeight,
        scrollHeight: wrapperRef.current.scrollHeight,
      });
      
      // Check if children are actually rendering
      setTimeout(() => {
        if (wrapperRef.current) {
          const directChildren = Array.from(wrapperRef.current.children);
          console.log('PageWrapper - Direct children count:', directChildren.length);
          directChildren.forEach((child, idx) => {
            const htmlEl = child as HTMLElement;
            console.log(`PageWrapper - Direct child ${idx}:`, {
              tag: htmlEl.tagName,
              id: htmlEl.id,
              className: htmlEl.className,
              computedStyle: {
                display: window.getComputedStyle(htmlEl).display,
                visibility: window.getComputedStyle(htmlEl).visibility,
                opacity: window.getComputedStyle(htmlEl).opacity,
                height: window.getComputedStyle(htmlEl).height,
                width: window.getComputedStyle(htmlEl).width,
                backgroundColor: window.getComputedStyle(htmlEl).backgroundColor,
                color: window.getComputedStyle(htmlEl).color,
              },
              offsetHeight: htmlEl.offsetHeight,
              offsetWidth: htmlEl.offsetWidth,
              textContent: htmlEl.textContent?.substring(0, 100)
            });
          });
          
          const allElements = wrapperRef.current.querySelectorAll('*');
          console.log('PageWrapper - Total child elements:', allElements.length);
          if (allElements.length > 0) {
            const firstFew = Array.from(allElements).slice(0, 10);
            console.log('PageWrapper - First 10 elements details:', firstFew.map(el => {
              const htmlEl = el as HTMLElement;
              const style = window.getComputedStyle(htmlEl);
              return {
                tag: htmlEl.tagName,
                id: htmlEl.id,
                className: htmlEl.className,
                display: style.display,
                visibility: style.visibility,
                opacity: style.opacity,
                hasText: !!htmlEl.textContent?.trim(),
                textPreview: htmlEl.textContent?.substring(0, 30)
              };
            }));
          }
        }
      }, 500);
    }
  }, [children]);

  return (
    <div 
      ref={wrapperRef}
      style={{ 
        width: '100%', 
        minHeight: '600px',
        position: 'relative',
        background: 'transparent',
        display: 'block',
        overflow: 'visible',
      }}
    >
      {children}
    </div>
  );
}

// Error Boundary Component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null; errorInfo: React.ErrorInfo | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error, errorInfo: null };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('PageEditorModal - Error rendering page component:', error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          padding: '3rem', 
          textAlign: 'center', 
          color: '#ef4444',
          minHeight: '400px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
          background: '#fef2f2',
          borderRadius: '0.5rem',
          border: '1px solid #fecaca'
        }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>
            Error rendering page
          </div>
          <div style={{ 
            fontSize: '0.875rem', 
            color: '#991b1b',
            background: '#ffffff',
            padding: '1rem',
            borderRadius: '0.375rem',
            maxWidth: '600px',
            textAlign: 'left',
            fontFamily: 'monospace',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word'
          }}>
            <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Error:</div>
            <div>{this.state.error?.message || 'Unknown error'}</div>
            {this.state.error?.stack && (
              <>
                <div style={{ fontWeight: 600, marginTop: '1rem', marginBottom: '0.5rem' }}>Stack:</div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  {this.state.error.stack.split('\n').slice(0, 5).join('\n')}
                </div>
              </>
            )}
          </div>
          <button
            onClick={() => this.setState({ hasError: false, error: null, errorInfo: null })}
            style={{
              marginTop: '1rem',
              padding: '0.75rem 1.5rem',
              background: '#5268ED',
              color: '#ffffff',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontWeight: 500,
              fontSize: '0.875rem',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#3d52d5'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#5268ED'}
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Page Editor Modal Component
interface PageEditorModalProps {
  page: Page;
  roles: Role[];
  sessionId: string;
  onClose: () => void;
  colors: any;
  t: (key: string) => string;
}

function PageEditorModal({ page, roles, sessionId, onClose, colors, t }: PageEditorModalProps) {
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedSection, setSelectedSection] = useState<Section | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hoveredSectionId, setHoveredSectionId] = useState<string | null>(null);
  const pageContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadSections();
  }, [page.page_id, sessionId]);

  const loadSections = async () => {
    try {
      const response = await fetch(
        buildApiUrl(`/v1/security/sections/page/${page.page_id}`),
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Session-ID': sessionId,
          },
        }
      );
      const data = await response.json();
      if (data.success && Array.isArray(data.sections)) {
        setSections(data.sections);
      }
    } catch (error) {
      console.error('Error loading sections:', error);
    }
  };

  useEffect(() => {
    if (!pageContainerRef.current || sections.length === 0) return;

    let timeoutId: ReturnType<typeof setTimeout>;
    let observer: MutationObserver | null = null;

    const attachListeners = () => {
      if (!pageContainerRef.current) return;

      let elementsFound = 0;
      sections.forEach((section) => {
        const selectors = [
          `#${section.section_id}`,
          `[id="${section.section_id}"]`,
          `[class*="${section.section_id}"]`,
          `[class*="${section.section_id.replace(/-/g, '_')}"]`,
        ];

        for (const selector of selectors) {
          try {
            const elements = pageContainerRef.current?.querySelectorAll(selector);
            elements?.forEach((el) => {
              if (!el.getAttribute('data-section-id')) {
                el.setAttribute('data-section-id', section.section_id);
                elementsFound++;
              }
            });
          } catch (e) {
            // Invalid selector
          }
        }
      });

      let currentHoveredElement: HTMLElement | null = null;

      const handleClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (!target) return;

        if (target.tagName === 'BUTTON' || target.tagName === 'INPUT' || target.tagName === 'A' || target.closest('button') || target.closest('a')) {
          const sectionElement = target.closest('[data-section-id]') as HTMLElement;
          if (sectionElement && sectionElement === target) {
            // This is a section element itself
          } else {
            return;
          }
        }

        const sectionElement = target.closest('[data-section-id]') as HTMLElement;
        
        if (sectionElement) {
          const sectionId = sectionElement.getAttribute('data-section-id');
          if (sectionId) {
            const section = sections.find(s => s.section_id === sectionId);
            if (section) {
              e.preventDefault();
              e.stopPropagation();
              e.stopImmediatePropagation();
              setSelectedSection(section);
              setSidebarOpen(true);
              return;
            }
          }
        }
      };

      const handleMouseEnter = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (!target) return;

        const sectionElement = target.closest('[data-section-id]') as HTMLElement;
        
        if (sectionElement && sectionElement !== currentHoveredElement) {
          // Don't show hover if this is the selected section
          const sectionId = sectionElement.getAttribute('data-section-id');
          if (sectionId === selectedSection?.section_id) {
            return;
          }

          // Remove hover from previous element
          if (currentHoveredElement) {
            const prevSectionId = currentHoveredElement.getAttribute('data-section-id');
            if (prevSectionId && prevSectionId !== selectedSection?.section_id) {
              currentHoveredElement.style.removeProperty('outline');
              currentHoveredElement.style.removeProperty('outline-offset');
              currentHoveredElement.style.removeProperty('cursor');
              currentHoveredElement.style.removeProperty('position');
              currentHoveredElement.style.removeProperty('box-shadow');
            }
          }

          if (sectionId) {
            currentHoveredElement = sectionElement;
            setHoveredSectionId(sectionId);
            // Figma-like hover: dashed border with blue color
            sectionElement.style.setProperty('outline', '2px dashed #5268ED', 'important');
            sectionElement.style.setProperty('outline-offset', '2px', 'important');
            sectionElement.style.setProperty('cursor', 'pointer', 'important');
            sectionElement.style.setProperty('position', 'relative', 'important');
            sectionElement.style.setProperty('box-shadow', '0 0 0 2px rgba(82, 104, 237, 0.1)', 'important');
          }
        }
      };

      const handleMouseLeave = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (!target) return;

        const sectionElement = target.closest('[data-section-id]') as HTMLElement;
        
        if (sectionElement && !sectionElement.contains(e.relatedTarget as Node)) {
          const sectionId = sectionElement.getAttribute('data-section-id');
          // Don't remove styles if this is the selected section
          if (sectionId && sectionId !== selectedSection?.section_id) {
            sectionElement.style.removeProperty('outline');
            sectionElement.style.removeProperty('outline-offset');
            sectionElement.style.removeProperty('cursor');
            sectionElement.style.removeProperty('position');
            sectionElement.style.removeProperty('box-shadow');
            if (currentHoveredElement === sectionElement) {
              currentHoveredElement = null;
              setHoveredSectionId(null);
            }
          }
        }
      };

      const container = pageContainerRef.current;
      
      if ((container as any)._cleanup) {
        (container as any)._cleanup();
      }
      
      container.addEventListener('click', handleClick, true);
      container.addEventListener('mouseover', handleMouseEnter, true);
      container.addEventListener('mouseout', handleMouseLeave, true);

      (container as any)._cleanup = () => {
        container.removeEventListener('click', handleClick, true);
        container.removeEventListener('mouseover', handleMouseEnter, true);
        container.removeEventListener('mouseout', handleMouseLeave, true);
      };
    };

    const runDetection = () => {
      attachListeners();
    };

    timeoutId = setTimeout(() => {
      runDetection();
      setTimeout(runDetection, 500);
      setTimeout(runDetection, 1500);

      if (pageContainerRef.current) {
        observer = new MutationObserver(() => {
          runDetection();
        });

        observer.observe(pageContainerRef.current, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-section-id']
        });
      }
    }, 800);

    return () => {
      clearTimeout(timeoutId);
      if (observer) {
        observer.disconnect();
      }
      if (pageContainerRef.current && (pageContainerRef.current as any)._cleanup) {
        (pageContainerRef.current as any)._cleanup();
      }
    };
  }, [sections, selectedSection]);

  // Apply persistent border to selected section
  useEffect(() => {
    if (!pageContainerRef.current || !selectedSection) return;

    // Remove previous selection border
    const allSections = pageContainerRef.current.querySelectorAll('[data-section-id]');
    allSections.forEach((el) => {
      const elSectionId = el.getAttribute('data-section-id');
      if (elSectionId === selectedSection.section_id) {
        // This is the selected section - apply persistent border
        (el as HTMLElement).style.setProperty('outline', '2px solid #5268ED', 'important');
        (el as HTMLElement).style.setProperty('outline-offset', '2px', 'important');
        (el as HTMLElement).style.setProperty('box-shadow', '0 0 0 4px rgba(82, 104, 237, 0.15)', 'important');
        (el as HTMLElement).style.setProperty('position', 'relative', 'important');
      } else {
        // Not selected - remove selection border (but keep hover if needed)
        const isHovered = elSectionId === hoveredSectionId;
        if (!isHovered) {
          (el as HTMLElement).style.removeProperty('outline');
          (el as HTMLElement).style.removeProperty('outline-offset');
          (el as HTMLElement).style.removeProperty('box-shadow');
        }
      }
    });

    // Scroll selected section into view
    const selectedElement = pageContainerRef.current.querySelector(`[data-section-id="${selectedSection.section_id}"]`) as HTMLElement;
    if (selectedElement) {
      selectedElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [selectedSection, hoveredSectionId]);

  const PageComponent = PAGE_COMPONENTS[page.page_id];

  // Debug logging
  useEffect(() => {
    console.log('PageEditorModal - page.page_id:', page.page_id);
    console.log('PageEditorModal - PageComponent:', PageComponent);
    console.log('PageEditorModal - Available components:', Object.keys(PAGE_COMPONENTS));
    console.log('PageEditorModal - sections loaded:', sections.length);
    if (PageComponent) {
      console.log('PageEditorModal - Page component found, should render');
    } else {
      console.error('PageEditorModal - Page component NOT found for:', page.page_id);
    }
  }, [page.page_id, PageComponent, sections.length]);

  if (!PageComponent) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}
        onClick={onClose}
      >
        <div
          style={{
            background: '#ffffff',
            padding: '2rem',
            borderRadius: '0.75rem',
            color: '#0f172a',
          }}
        >
          <p>Page component not found for: {page.page_id}</p>
          <p style={{ fontSize: '0.875rem', marginTop: '0.5rem', color: '#64748b' }}>
            Available pages: {Object.keys(PAGE_COMPONENTS).join(', ')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#ffffff',
        zIndex: 1000,
        display: 'flex',
      }}
    >
      {/* Canvas Area */}
      <div
        style={{
          flex: sidebarOpen ? '0 0 calc(100% - 360px)' : '1 1 100%',
          overflow: 'hidden',
          transition: 'flex 0.3s ease',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Top Toolbar */}
        <div
          style={{
            background: '#ffffff',
            borderBottom: '1px solid #e2e8f0',
            padding: '0.75rem 1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            zIndex: 10,
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={onClose}
              style={{
                background: '#f1f5f9',
                border: '1px solid #e2e8f0',
                cursor: 'pointer',
                padding: '0.5rem',
                borderRadius: '0.375rem',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#e2e8f0'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#f1f5f9'}
            >
              <X size={18} color="#0f172a" />
            </button>
            <div style={{ borderLeft: '1px solid #e2e8f0', height: '24px' }} />
            <div>
              <h2 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0f172a', margin: 0 }}>
                {page.page_name}
              </h2>
              <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>
                {sections.length} {t('sections')} • {t('Click to edit')}
              </p>
            </div>
          </div>
          
          {/* Section count indicator */}
          {sections.length > 0 && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              fontSize: '0.75rem',
              color: '#94a3b8'
            }}>
              {selectedSection && (
                <span style={{ 
                  background: '#eff6ff',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '0.25rem',
                  color: '#5268ED',
                  border: '1px solid #bfdbfe',
                  fontWeight: 500,
                }}>
                  {t('Selected')}: {selectedSection.section_name}
                </span>
              )}
              <span style={{ color: '#64748b' }}>
                {sections.length} {t('sections')}
              </span>
            </div>
          )}
        </div>

        {/* Canvas with Page Content */}
        <div style={{ 
          flex: 1,
          overflow: 'auto',
          background: '#f8fafc',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          padding: '2rem',
          position: 'relative',
        }}>
          <div 
            ref={pageContainerRef}
            style={{ 
              background: 'transparent',
              borderRadius: '0.5rem',
              boxShadow: 'none',
              width: '100%',
              maxWidth: '1400px',
              minHeight: '800px',
              position: 'relative',
              overflow: 'visible',
              padding: '0',
              display: 'block',
            }}
          >
            {PageComponent ? (
              <ErrorBoundary>
                <React.Suspense fallback={
                  <div style={{ 
                    padding: '3rem', 
                    textAlign: 'center', 
                    color: '#64748b',
                    minHeight: '400px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column',
                    gap: '1rem'
                  }}>
                    <div style={{ fontSize: '1rem', fontWeight: 500 }}>{t('Loading page...')}</div>
                    <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>{page.page_name}</div>
                  </div>
                }>
                  <PageWrapper>
                    <CaslDebugWrapper>
                      <PageComponent />
                    </CaslDebugWrapper>
                  </PageWrapper>
                </React.Suspense>
              </ErrorBoundary>
            ) : (
              <div style={{ 
                padding: '3rem', 
                textAlign: 'center', 
                color: '#64748b',
                minHeight: '400px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: '1rem'
              }}>
                <p style={{ fontSize: '1rem', fontWeight: 600, color: '#0f172a', margin: 0 }}>
                  {t('Page component not found')}
                </p>
                <p style={{ fontSize: '0.875rem', margin: 0 }}>
                  {t('Page ID')}: {page.page_id}
                </p>
                <p style={{ fontSize: '0.875rem', margin: 0, color: '#94a3b8' }}>
                  {t('Available pages')}: {Object.keys(PAGE_COMPONENTS).join(', ')}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Hover Indicator - Tooltip */}
        {hoveredSectionId && hoveredSectionId !== selectedSection?.section_id && (
          <div
            style={{
              position: 'fixed',
              bottom: '2rem',
              left: '50%',
              transform: 'translateX(-50%)',
              background: '#0f172a',
              color: '#ffffff',
              padding: '0.5rem 0.75rem',
              borderRadius: '0.375rem',
              fontSize: '0.75rem',
              fontWeight: 500,
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)',
              zIndex: 10000,
              pointerEvents: 'none',
              border: '1px solid #334155',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <div style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#5268ED',
            }} />
            <span>
              {sections.find((s) => s.section_id === hoveredSectionId)?.section_name || hoveredSectionId}
            </span>
            <span style={{ color: '#94a3b8', fontSize: '0.6875rem' }}>
              ({sections.find((s) => s.section_id === hoveredSectionId)?.section_type})
            </span>
          </div>
        )}

        {/* Selected Section Indicator */}
        {selectedSection && (
          <div
            style={{
              position: 'fixed',
              bottom: '2rem',
              right: sidebarOpen ? '380px' : '2rem',
              background: '#5268ED',
              color: '#FFFFFF',
              padding: '0.5rem 0.75rem',
              borderRadius: '0.375rem',
              fontSize: '0.75rem',
              fontWeight: 600,
              boxShadow: '0 10px 15px -3px rgba(82, 104, 237, 0.4)',
              zIndex: 10000,
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'right 0.3s ease',
            }}
          >
            <div style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: '#ffffff',
            }} />
            <span>
              {t('Editing')}: {selectedSection.section_name}
            </span>
          </div>
        )}
      </div>

      {/* Properties Sidebar - Figma-like Control Panel */}
      {sidebarOpen && selectedSection && (
        <div
          style={{
            width: '360px',
            background: '#ffffff',
            borderLeft: '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '-4px 0 6px -1px rgba(0, 0, 0, 0.1)',
            position: 'relative',
            zIndex: 100,
          }}
        >
          <SectionEditorSidebar
            section={selectedSection}
            roles={roles}
            sessionId={sessionId}
            onClose={() => {
              setSidebarOpen(false);
              setSelectedSection(null);
              // Remove selection border when closing
              if (pageContainerRef.current) {
                const selectedEl = pageContainerRef.current.querySelector(`[data-section-id="${selectedSection.section_id}"]`) as HTMLElement;
                if (selectedEl) {
                  selectedEl.style.removeProperty('outline');
                  selectedEl.style.removeProperty('outline-offset');
                  selectedEl.style.removeProperty('box-shadow');
                }
              }
            }}
            onSave={() => {
              // Refresh sections after save
              loadSections();
            }}
            colors={colors}
            t={t}
          />
        </div>
      )}
    </div>
  );

// Section Editor Modal Component
interface SectionEditorModalProps {
  section: Section;
  roles: Role[];
  sessionId: string;
  onClose: () => void;
  onSave: () => void;
  colors: any;
  t: (key: string) => string;
}

function SectionEditorModal({
  section,
  roles,
  sessionId,
  onClose,
  onSave,
  colors,
  t,
}: SectionEditorModalProps) {
  const [styles, setStyles] = useState({
    background_color: '',
    text_color: '',
    border_color: '',
    border_width: 1,
    border_radius: 0,
  });
  const [sectionPermissions, setSectionPermissions] = useState<any[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]); // Changed to string[] since role.id is now a string
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    loadSectionData();
  }, [section.section_id, sessionId, theme]);

  const loadSectionData = async () => {
    try {
      setLoading(true);
      
      // Load styles
      const stylesResponse = await fetch(
        buildApiUrl(`/v1/personalization/styles/${section.section_id}?theme=${theme}`),
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Session-ID': sessionId,
          },
        }
      );
      const stylesData = await stylesResponse.json();
      if (stylesData.success && stylesData.styles) {
        setStyles({
          background_color: stylesData.styles.background_color || '',
          text_color: stylesData.styles.text_color || '',
          border_color: stylesData.styles.border_color || '',
          border_width: stylesData.styles.border_width || 1,
          border_radius: stylesData.styles.border_radius || 0,
        });
      }

      // Load permissions
      const permResponse = await fetch(
        buildApiUrl(`/v1/security/permissions/section/${section.section_id}`),
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Session-ID': sessionId,
          },
        }
      );
      const permData = await permResponse.json();
      if (permData.success && Array.isArray(permData.permissions)) {
        setSectionPermissions(permData.permissions);
        // Map role_id to string to match the new role.id format
        const allowedRoles = permData.permissions
          .filter((p: any) => p.can_view)
          .map((p: any) => String(p.role_id)); // Convert to string to match role.id
        setSelectedRoles(allowedRoles);
      }
    } catch (error) {
      console.error('Error loading section data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      // Save styles
      await fetch(buildApiUrl('/v1/personalization/styles'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': sessionId,
        },
        body: JSON.stringify({
          section_id: section.section_id,
          theme,
          ...styles,
        }),
      });

      // Save permissions
      const rolePermissions = roles.map((role) => ({
        role_id: String(role.id), // Ensure it's a string to match database
        can_view: selectedRoles.includes(String(role.id)),
        can_edit: selectedRoles.includes(String(role.id)),
        can_execute: section.section_type === 'button' ? selectedRoles.includes(String(role.id)) : false,
      }));

      await fetch(buildApiUrl('/v1/security/permissions/section'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': sessionId,
        },
        body: JSON.stringify({
          section_id: section.section_id,
          role_permissions: rolePermissions,
          admin_user_id: 1,
        }),
      });

      onSave();
    } catch (error) {
      console.error('Error saving section data:', error);
      alert('Error saving changes');
    }
  };

  const toggleRole = (roleId: string | number) => {
    const roleIdStr = String(roleId); // Convert to string for consistency
    if (selectedRoles.includes(roleIdStr)) {
      setSelectedRoles(selectedRoles.filter((id) => id !== roleIdStr));
    } else {
      setSelectedRoles([...selectedRoles, roleIdStr]);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000,
          backdropFilter: 'blur(4px)',
        }}
        onClick={onClose}
      >
        <div
          style={{
            background: colors.card,
            padding: '2rem',
            borderRadius: '1rem',
            color: colors.textPrimary,
            fontSize: '1.125rem',
            fontWeight: 600,
          }}
        >
          {t('Loading...')}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
        padding: '2rem',
        backdropFilter: 'blur(4px)',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: colors.card,
          borderRadius: '1.25rem',
          width: '100%',
          maxWidth: '750px',
          maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: '0 25px 50px rgba(0,0,0,0.3)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '2rem',
            borderBottom: `2px solid ${colors.border}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: colors.textPrimary, marginBottom: '0.5rem' }}>
              {t('Edit Section')}
            </h2>
            <p style={{ fontSize: '1rem', color: colors.textSecondary }}>{section.section_name}</p>
            <span style={{ fontSize: '0.8125rem', color: colors.textSecondary, marginTop: '0.25rem', display: 'inline-block' }}>
              {section.section_type} • {section.section_id}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{
              background: colors.background,
              border: 'none',
              cursor: 'pointer',
              padding: '0.625rem',
              borderRadius: '0.625rem',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = colors.border}
            onMouseLeave={(e) => e.currentTarget.style.background = colors.background}
          >
            <X size={24} color={colors.textPrimary} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '2rem' }}>
          {/* Theme Selector */}
          <div style={{ marginBottom: '2rem' }}>
            <label style={{ display: 'block', fontSize: '1rem', fontWeight: 600, color: colors.textPrimary, marginBottom: '0.75rem' }}>
              {t('Theme')}
            </label>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {(['light', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  style={{
                    flex: 1,
                    padding: '0.875rem',
                    borderRadius: '0.75rem',
                    border: `2px solid ${theme === t ? colors.action : colors.border}`,
                    background: theme === t ? `${colors.action}15` : colors.background,
                    color: colors.textPrimary,
                    fontWeight: 600,
                    fontSize: '1rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    if (theme !== t) {
                      e.currentTarget.style.borderColor = colors.action;
                      e.currentTarget.style.background = `${colors.action}08`;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (theme !== t) {
                      e.currentTarget.style.borderColor = colors.border;
                      e.currentTarget.style.background = colors.background;
                    }
                  }}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Styles Section */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: colors.textPrimary, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Palette size={20} color={colors.action} />
              {t('Styles')}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.9375rem', fontWeight: 600, color: colors.textPrimary, marginBottom: '0.625rem' }}>
                  {t('Background Color')}
                </label>
                <div style={{ display: 'flex', gap: '0.625rem' }}>
                  <input
                    type="color"
                    value={styles.background_color || '#ffffff'}
                    onChange={(e) => setStyles({ ...styles, background_color: e.target.value })}
                    style={{ width: '60px', height: '44px', border: `2px solid ${colors.border}`, borderRadius: '0.625rem', cursor: 'pointer' }}
                  />
                  <input
                    type="text"
                    value={styles.background_color}
                    onChange={(e) => setStyles({ ...styles, background_color: e.target.value })}
                    placeholder="#FFFFFF"
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      border: `2px solid ${colors.border}`,
                      borderRadius: '0.625rem',
                      background: colors.background,
                      color: colors.textPrimary,
                      fontSize: '0.9375rem',
                    }}
                  />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.9375rem', fontWeight: 600, color: colors.textPrimary, marginBottom: '0.625rem' }}>
                  {t('Text Color')}
                </label>
                <div style={{ display: 'flex', gap: '0.625rem' }}>
                  <input
                    type="color"
                    value={styles.text_color || '#000000'}
                    onChange={(e) => setStyles({ ...styles, text_color: e.target.value })}
                    style={{ width: '60px', height: '44px', border: `2px solid ${colors.border}`, borderRadius: '0.625rem', cursor: 'pointer' }}
                  />
                  <input
                    type="text"
                    value={styles.text_color}
                    onChange={(e) => setStyles({ ...styles, text_color: e.target.value })}
                    placeholder="#000000"
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      border: `2px solid ${colors.border}`,
                      borderRadius: '0.625rem',
                      background: colors.background,
                      color: colors.textPrimary,
                      fontSize: '0.9375rem',
                    }}
                  />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.9375rem', fontWeight: 600, color: colors.textPrimary, marginBottom: '0.625rem' }}>
                  {t('Border Color')}
                </label>
                <div style={{ display: 'flex', gap: '0.625rem' }}>
                  <input
                    type="color"
                    value={styles.border_color || '#e6e6e6'}
                    onChange={(e) => setStyles({ ...styles, border_color: e.target.value })}
                    style={{ width: '60px', height: '44px', border: `2px solid ${colors.border}`, borderRadius: '0.625rem', cursor: 'pointer' }}
                  />
                  <input
                    type="text"
                    value={styles.border_color}
                    onChange={(e) => setStyles({ ...styles, border_color: e.target.value })}
                    placeholder="#E6E6E6"
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      border: `2px solid ${colors.border}`,
                      borderRadius: '0.625rem',
                      background: colors.background,
                      color: colors.textPrimary,
                      fontSize: '0.9375rem',
                    }}
                  />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.9375rem', fontWeight: 600, color: colors.textPrimary, marginBottom: '0.625rem' }}>
                  {t('Border Width')}
                </label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  value={styles.border_width}
                  onChange={(e) => setStyles({ ...styles, border_width: parseInt(e.target.value) || 0 })}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: `2px solid ${colors.border}`,
                    borderRadius: '0.625rem',
                    background: colors.background,
                    color: colors.textPrimary,
                    fontSize: '0.9375rem',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.9375rem', fontWeight: 600, color: colors.textPrimary, marginBottom: '0.625rem' }}>
                  {t('Border Radius')}
                </label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={styles.border_radius}
                  onChange={(e) => setStyles({ ...styles, border_radius: parseInt(e.target.value) || 0 })}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: `2px solid ${colors.border}`,
                    borderRadius: '0.625rem',
                    background: colors.background,
                    color: colors.textPrimary,
                    fontSize: '0.9375rem',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Permissions Section */}
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: colors.textPrimary, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Shield size={20} color={colors.action} />
              {t('Permissions')}
            </h3>
            {roles.length === 0 ? (
              <div style={{ 
                padding: '1.5rem', 
                textAlign: 'center', 
                background: colors.background, 
                border: `2px dashed ${colors.border}`, 
                borderRadius: '0.5rem',
                color: colors.textSecondary 
              }}>
                <p style={{ marginBottom: '0.5rem', fontWeight: 600, color: colors.textPrimary }}>
                  {t('No roles found')}
                </p>
                <p style={{ fontSize: '0.875rem' }}>
                  {t('Make sure users have roles assigned in the res_users.role column')}
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {roles.map((role) => {
                const isSelected = selectedRoles.includes(String(role.id));
                return (
                  <label
                    key={role.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '1rem',
                      borderRadius: '0.75rem',
                      border: `2px solid ${isSelected ? colors.action : colors.border}`,
                      background: isSelected ? `${colors.action}15` : colors.background,
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onClick={() => toggleRole(role.id)}
                    onMouseEnter={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.borderColor = colors.action;
                        e.currentTarget.style.background = `${colors.action}08`;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.borderColor = colors.border;
                        e.currentTarget.style.background = colors.background;
                      }
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleRole(role.id)}
                      style={{ accentColor: colors.action, width: '1.25rem', height: '1.25rem', cursor: 'pointer' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, color: colors.textPrimary, fontSize: '1rem' }}>{role.name}</div>
                      {role.description && (
                        <div style={{ fontSize: '0.875rem', color: colors.textSecondary, marginTop: '0.25rem' }}>{role.description}</div>
                      )}
                    </div>
                    {isSelected ? (
                      <Unlock size={22} color={colors.action} />
                    ) : (
                      <Lock size={22} color={colors.textSecondary} />
                    )}
                  </label>
                );
              })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '1.5rem 2rem',
            borderTop: `2px solid ${colors.border}`,
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '1rem',
          }}
        >
          <Button
            onClick={onClose}
            style={{
              padding: '0.75rem 1.5rem',
              border: `2px solid ${colors.border}`,
              background: colors.background,
              color: colors.textPrimary,
              borderRadius: '0.75rem',
              fontWeight: 600,
              fontSize: '1rem',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = colors.border}
            onMouseLeave={(e) => e.currentTarget.style.background = colors.background}
          >
            {t('Cancel')}
          </Button>
          <Button
            onClick={handleSave}
            style={{
              padding: '0.75rem 1.5rem',
              background: colors.action,
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '0.75rem',
              fontWeight: 600,
              fontSize: '1rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.625rem',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
          >
            <Save size={18} />
            {t('Save')}
          </Button>
        </div>
      </div>
    </div>
  );
}
}

