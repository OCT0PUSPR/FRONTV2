// =============================================
// ProtectedRoute.tsx
// Route protection using CASL permissions
// =============================================

"use client"

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useCasl } from '../../context/casl';
import { useTranslation } from 'react-i18next';
import { ShieldAlert, ArrowLeft, Home, Mail } from 'lucide-react';
import { useTheme } from '../../context/theme';

interface ProtectedRouteProps {
  children: React.ReactNode;
  pageId: string;
}

/**
 * ProtectedRoute Component
 * 
 * Protects routes based on CASL permissions.
 * If user doesn't have 'view' permission for the page, shows access denied message.
 * 
 * @example
 * <ProtectedRoute pageId="attributes">
 *   <AttributesPage />
 * </ProtectedRoute>
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, pageId }) => {
  const { canViewPage, isLoading } = useCasl();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const location = useLocation();

  const hasAccess = canViewPage(pageId);
  
  if (isLoading && !hasAccess) {
    return <>{children}</>;
  }

  if (isLoading) {
    return <>{children}</>;
  }

  if (!hasAccess) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: `linear-gradient(135deg, ${colors.background} 0%, ${colors.card} 100%)`,
        padding: '2rem',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative background elements */}
        <div style={{
          position: 'absolute',
          top: '-10%',
          right: '-5%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${colors.action}08 0%, transparent 70%)`,
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-15%',
          left: '-10%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${colors.cancel}05 0%, transparent 70%)`,
          pointerEvents: 'none',
        }} />

        <div style={{
          background: colors.card,
          border: `1px solid ${colors.border}`,
          borderRadius: '1.5rem',
          padding: '3.5rem 3rem',
          maxWidth: '560px',
          width: '100%',
          textAlign: 'center',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.08), 0 8px 20px rgba(0, 0, 0, 0.06)',
          position: 'relative',
          zIndex: 1,
        }}>
          {/* Icon container with animated gradient */}
          <div style={{
            width: '96px',
            height: '96px',
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${colors.cancel}12 0%, ${colors.cancel}08 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 2rem',
            position: 'relative',
          }}>
            <div style={{
              position: 'absolute',
              inset: '-4px',
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${colors.cancel}20, transparent)`,
              opacity: 0.5,
              filter: 'blur(8px)',
            }} />
            <ShieldAlert size={48} color={colors.cancel} strokeWidth={1.5} style={{ position: 'relative', zIndex: 1 }} />
          </div>

          {/* Status code */}
          <div style={{
            fontSize: '0.875rem',
            fontWeight: 600,
            color: colors.cancel,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            marginBottom: '0.75rem',
          }}>
            {t('Error 403')}
          </div>

          {/* Heading */}
          <h1 style={{
            fontSize: '2rem',
            fontWeight: 700,
            color: colors.textPrimary,
            marginBottom: '1rem',
            lineHeight: '1.2',
            letterSpacing: '-0.02em',
          }}>
            {t('Access Restricted')}
          </h1>

          {/* Description */}
          <p style={{
            fontSize: '1.0625rem',
            color: colors.textSecondary,
            marginBottom: '0.75rem',
            lineHeight: '1.6',
            fontWeight: 400,
          }}>
            {t("You don't have permission to view this page.")}
          </p>

          <p style={{
            fontSize: '0.9375rem',
            color: colors.textSecondary,
            marginBottom: '2.5rem',
            lineHeight: '1.6',
            opacity: 0.8,
          }}>
            {t('If you believe this is an error, please contact your administrator for access rights.')}
          </p>

          {/* Action buttons */}
          <div style={{
            display: 'flex',
            gap: '1rem',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}>
            <button
              onClick={() => window.history.back()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.875rem 1.75rem',
                background: colors.action,
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '0.75rem',
                fontSize: '0.9375rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: `0 2px 8px ${colors.action}30`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = `0 4px 12px ${colors.action}40`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = `0 2px 8px ${colors.action}30`;
              }}
            >
              <ArrowLeft size={18} />
              {t('Go Back')}
            </button>

            <button
              onClick={() => window.location.href = '/'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.875rem 1.75rem',
                background: 'transparent',
                color: colors.textPrimary,
                border: `2px solid ${colors.border}`,
                borderRadius: '0.75rem',
                fontSize: '0.9375rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = colors.action;
                e.currentTarget.style.color = colors.action;
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = colors.border;
                e.currentTarget.style.color = colors.textPrimary;
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <Home size={18} />
              {t('Home')}
            </button>
          </div>

          {/* Help text */}
          <div style={{
            marginTop: '2.5rem',
            paddingTop: '2rem',
            borderTop: `1px solid ${colors.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            color: colors.textSecondary,
            fontSize: '0.875rem',
          }}>
            <Mail size={16} />
            <span>
              {t('Need help?')}{' '}
              <a
                href="mailto:support@company.com"
                style={{
                  color: colors.action,
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.textDecoration = 'underline';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.textDecoration = 'none';
                }}
              >
                {t('Contact Support')}
              </a>
            </span>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};