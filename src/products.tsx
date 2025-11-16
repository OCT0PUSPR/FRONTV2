'use client';

import { useState } from 'react'
import { useAuth } from '../context/auth.tsx'
import { RefreshCcw, File } from 'lucide-react'
import loadingAnimation from './assets/loading.json'
import { ProductRecords } from './components/ProductRecords.tsx'
import { ProductModal } from './components/ProductModal.tsx'
import { useTheme } from '../context/theme.tsx';
import { useData } from '../context/data.tsx'

// Using products from DataProvider; no local Product interface needed

function Products() {
    const { sessionId } = useAuth()
    const { productTemplates, loading, errors, fetchData } = useData() as any
    const { colors } = useTheme()
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [selectedProduct, setSelectedProduct] = useState<any>(null)
    
    // Note: Data is automatically fetched by DataProvider when route changes via refreshAllData()

    const handleGetProducts = async () => {
        if (sessionId) await fetchData('productTemplates')
    }

    const handleAddProduct = () => {
        setSelectedProduct(null)
        setIsModalOpen(true)
    }

    const handleModalClose = () => {
        setIsModalOpen(false)
        setSelectedProduct(null)
    }

    const handleModalSuccess = () => {
        // Refresh products after successful create/update
        if (sessionId) {
            fetchData('productTemplates')
        }
    }

  return (
    <div className="min-h-screen" style={{ background: colors.background}}>
      {/* Clean Header */}
      <div className="mx-auto max-w-[1600px] space-y-8 px-4 ">
        {/* Main Content */}
        <div>
          {/* Products Section */}
          <div>
            {errors.productTemplates ? (
              <div className="text-center py-24">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: "#F2F3EC" }}>
                  <File className="w-8 h-8" style={{ color: "#1B475D" }} />
                </div>
                <h3 className="text-lg font-medium mb-2" style={{ color: "#1B475D" }}>Failed to load products</h3>
                <p className="mb-6" style={{ color: "#1B475D", opacity: 0.7 }}>{errors.productTemplates}</p>
                <button 
                  onClick={handleGetProducts}
                  className="inline-flex items-center gap-2 px-4 py-2 text-white rounded-lg transition-colors"
                  style={{ background: "linear-gradient(135deg, #1B475D 0%, #0F2A3D 100%)" }}
                >
                  <RefreshCcw className="w-4 h-4" />
                  Retry
                </button>
              </div>
            ) : (
              <div className="bg-white">
                <ProductRecords 
                  products={productTemplates || []} 
                  onAddProduct={handleAddProduct}
                  onRefresh={handleGetProducts}
                  isLoading={!!loading?.productTemplates}
                  loadingAnimation={loadingAnimation}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Product Modal */}
      <ProductModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
      />
    </div>
  )
}

export default Products

