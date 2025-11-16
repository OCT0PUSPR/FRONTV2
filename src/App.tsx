import { useEffect } from 'react'
import './App.css'
import { useAuth } from '../context/auth.tsx'
import { SidebarProvider, useSidebar } from '../context/sidebar.tsx'
import { DataProvider } from '../context/data.tsx'
import { ThemeProvider } from '../context/theme'
import { SecurityProvider } from '../context/security.tsx'
import { PersonalizationProvider } from '../context/personalization.tsx'
import { CaslProvider } from '../context/casl.tsx'
import { ProtectedRoute } from './components/ProtectedRoute.tsx'
import { ROUTE_TO_PAGE_ID } from './config/pageRoutes.ts'
import { Route, Routes, useNavigate, Navigate } from "react-router"
import Lottie from 'lottie-react'
import loadingAnimation from './assets/loading.json'
import Inventory from './inventory.tsx'
import Signin from './signin.tsx'
import { EnhancedSidebar } from '../@/components/EnhancedSidebar.tsx'
import { ChatBot } from './components/ChatBot.tsx'
import Products from './products.tsx'
import PhysicalInventory from './physical-inventory.tsx'
import WarehouseDashboard from './overview.tsx'
import Stocks  from './stocks.tsx'
import MovesHistoryPage from './movesHistory.tsx'
import ValuationPage from './valuation.tsx'
import LocationsPage from './locations.tsx'
import WarehousesPage from './warehouse.tsx'
import OperationTypesPage from './operations.tsx'
import RoutesPage from './routes.tsx'
import RulesPage from './rules.tsx'
import SettingsPage from './settings.tsx'
import SetupPage from './setup.tsx'
import StorageCategoriesPage from './storage.tsx'
import PutawaysRulesPage from './putaway.tsx'
import ProductCategoriesPage from './categories.tsx'
import AttributesPage from './attributes.tsx'
import UnitsOfMeasurePage from './uom.tsx'
import DeliveryMethodsPage from './deliveryMethods.tsx'
import PackageTypesPage from './package-types.tsx'
import ProductPackagingsPage from './product-packaging.tsx'
import MovesAnalysisPage from './moves-analysis.tsx'
import ProductVariantsPage from './product-variants.tsx'
import LotsSerialNumbersPage from './serial-numbers.tsx'
import PackagesPage from './product-packages.tsx'
import TransferReceiptsPage from './receipts.tsx'
import TransferDeliveriesPage from './deliveries.tsx'
import InternalTransfersPage from './internal.tsx'
import ManufacturingPage from './manufacturing.tsx'
import DropshipsPage from './dropship.tsx'
import BatchTransfersPage from './batch.tsx'
import WaveTransfersPage from './wave.tsx'
import ScrapOrdersPage from './scrap.tsx'
import WarehouseManager from './warehouse-view.tsx'
import LandedCostsPage from './landing-costs.tsx'
import { useTranslation } from 'react-i18next'
import ReportingLocationConst from './reporting-location.tsx'
import FieldsTesterPage from './fields-tester.tsx'
import DashboardPage from './dashboard.tsx'
import Workflow from './workflowBuilder.tsx'
import WorkflowBuilder from './workflowBuilder.tsx'
import { ReactFlowProvider } from 'reactflow'
import Workflows from './workflows.tsx'
import ApprovalPage from './pages/ApprovalPage.tsx'
import SurveyCreator from './form'
import WorkflowV2 from './workflowV2.tsx'
import AdminPage from './pages/admin.tsx'
import { Toaster } from "sonner"
import HeaderNavbar from './components/HeaderNavbar.tsx'

function AppContent() {
  const { isAuthenticated, isLoading, signOut } = useAuth()
  const { isCollapsed } = useSidebar()
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  const isRTL = i18n.dir() === 'rtl'
  
  
  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        width: '100vw',
        position: 'fixed',
        top: 0,
        left: 0,
        backgroundColor: '#ffffff'
      }}>
        <div style={{
          width: '300px',
          height: '300px',
          maxWidth: '90vw',
          maxHeight: '90vh'
        }}>
          <Lottie 
            animationData={loadingAnimation} 
            loop={true}
            style={{
              width: '100%',
              height: '100%'
            }}
          />
        </div>
      </div>
    )
  }

  return (
    <Routes>
      {/* Public route */}
      <Route path="/signin" element={<Signin />} />
      <Route path="/setup" element={<SetupPage />} />

      {/* Protected routes with global layout */}
      <Route
        path="/*"
        element={
          isAuthenticated ? (
            <div className="flex h-screen overflow-hidden">
              <EnhancedSidebar />
              <main className={`flex-1 overflow-hidden transition-all duration-300 ${isCollapsed ? (isRTL ? 'mr-20' : 'ml-20') : (isRTL ? 'mr-64' : 'ml-64')}`}>
                <div className="flex flex-col h-full">
                  <HeaderNavbar />
                  <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0">
                    <Routes>
                      <Route path="/inventory" element={<Inventory />} />
                      <Route path="/products" element={<Products />} />
                      <Route path="/overview" element={<WarehouseDashboard />} />
                      <Route path="/stocks" element={<Stocks />} />
                      <Route path="/receipts" element={<TransferReceiptsPage />} />
                      <Route path="/deliveries" element={<ProtectedRoute pageId="deliveries"><TransferDeliveriesPage /></ProtectedRoute>} />
                      <Route path="/internal" element={<ProtectedRoute pageId="internal"><InternalTransfersPage /></ProtectedRoute>} />
                      <Route path="/dropships" element={<ProtectedRoute pageId="dropship"><DropshipsPage /></ProtectedRoute>} />
                      <Route path="/batch" element={<ProtectedRoute pageId="batch"><BatchTransfersPage /></ProtectedRoute>} />
                      <Route path="/wave" element={<WaveTransfersPage />} />
                      <Route path='/moves-history' element={<MovesHistoryPage />} />
                      <Route path='/valuation' element={<ValuationPage />} />
                      <Route path='/locations' element={<ProtectedRoute pageId="locations"><LocationsPage /></ProtectedRoute>} />
                      <Route path="/physical-inventory" element={<PhysicalInventory />} />
                      <Route path="/warehouse" element={<WarehousesPage />} />
                      <Route path="/operations" element={<OperationTypesPage />} />
                      <Route path="/rules" element={<RulesPage />} />
                      <Route path="/routes" element={<RoutesPage />} />
                      <Route path="/storage" element={<StorageCategoriesPage />} />
                      <Route path="/putaway" element={<PutawaysRulesPage />} />
                      <Route path="/categories" element={<ProtectedRoute pageId="categories"><ProductCategoriesPage /></ProtectedRoute>} />
                      <Route path="/attributes" element={<ProtectedRoute pageId="attributes"><AttributesPage /></ProtectedRoute>} />
                      <Route path="/uom-categories" element={<UnitsOfMeasurePage />} />
                      <Route path="/delivery-methods" element={<ProtectedRoute pageId="delivery-methods"><DeliveryMethodsPage /></ProtectedRoute>} />
                      <Route path="/package-types" element={<PackageTypesPage />} />
                      <Route path="/product-packagings" element={<ProductPackagingsPage />} />
                      <Route path="/moves-analysis" element={<MovesAnalysisPage />} />
                      <Route path="/product-variants" element={<ProductVariantsPage />} />
                      <Route path="/lots-serial" element={<LotsSerialNumbersPage />} />
                      <Route path="/product-packages" element={<PackagesPage />} />
                      <Route path="/settings" element={<SettingsPage />} />
                      <Route path="/manufacturing" element={<ManufacturingPage />} />
                      <Route path="/scrap" element={<ScrapOrdersPage />} />
                      <Route path="/warehouse-view" element={<WarehouseManager />} />
                      <Route path="/landing-costs" element={<ProtectedRoute pageId="landing-costs"><LandedCostsPage /></ProtectedRoute>} />
                      <Route path="/warehouse-locations" element={<WarehousesPage/>}/>
                      <Route path="/reporting-location" element={<ReportingLocationConst/>}/>
                      <Route path="/" element={<Navigate to="/overview" replace />} />
                      <Route path="/testing" element={<FieldsTesterPage/>}/>
                      <Route path="/settings" element={<SettingsPage/>}/>
                      <Route path="/dashboard" element={<ProtectedRoute pageId="dashboard"><DashboardPage/></ProtectedRoute>}/>
                      <Route path="/workflows" element={<ReactFlowProvider><Workflows/></ReactFlowProvider>}/>
                      <Route path="/workflow-builder" element={<ReactFlowProvider><WorkflowBuilder/></ReactFlowProvider>}/>
                      <Route path="/builder/:id" element={<ReactFlowProvider><WorkflowBuilder/></ReactFlowProvider>}/>
                      <Route path="/workflow-v2" element={<WorkflowV2/>}/>
                      <Route path="/workflow-v2/:id" element={<WorkflowV2/>}/>
                      <Route path="/approval/:taskId" element={<ApprovalPage/>}/>
                      <Route path="/form" element={<SurveyCreator/>}/>
                      <Route path="/admin" element={<AdminPage/>}/>
                    </Routes>
                  </div>
                </div>
              </main>
              <ChatBot />
            </div>
          ) : (
            <Navigate to="/signin" replace />
          )
        }
      />

      {/* Default redirect */}
      <Route path="*" element={<Navigate to={isAuthenticated ? "/overview" : "/signin"} replace />} />
    </Routes>
  )
}

function App() {
  return (
    <ThemeProvider>
      <DataProvider>
        <SecurityProvider>
          <CaslProvider>
            <PersonalizationProvider>
              <SidebarProvider>
                <AppContent />
                <Toaster position="top-right" richColors />
              </SidebarProvider>
            </PersonalizationProvider>
          </CaslProvider>
        </SecurityProvider>
      </DataProvider>
    </ThemeProvider>
  )
}

export default App
