"use client"

import { useState, useEffect, useRef } from "react"
import { useTranslation } from "react-i18next"
import { ArrowLeft, Plus, Trash2, Upload, ChevronDown, Check } from "lucide-react"
import { CustomTextarea } from "./ui/CustomTextarea"
import { CustomInput } from "./CusotmInput"
import { CustomDropdown as NewCustomDropdown } from "./NewCustomDropdown"
import { IOSCheckbox } from "./IOSCheckbox"
import { useSidebar } from "../../context/sidebar"
import { useTheme } from "../../context/theme"
import { API_CONFIG } from "../config/api"
import { ConfirmationModal } from "./ConfirmationModal"
import Toast from "./Toast"

interface Product {
  id?: number
  name?: string
  default_code?: string
  qty_available?: number
  virtual_available?: number
  list_price?: number
  standard_price?: number
  image_512?: string
  categ_id?: [number, string] | number
  weight?: number
  sale_ok?: boolean
  barcode?: string
  taxes_id?: number[]
  supplier_taxes_id?: number[]
  is_storable?: boolean
  optional_product_ids?: number[]
  accessory_product_ids?: number[]
  alternative_product_ids?: number[]
  product_tag_ids?: number[]
  website_id?: number
  pos_categ_ids?: number[]
  out_of_stock_message?: string
  is_published?: boolean
  allow_out_of_stock_order?: boolean
  description_purchase?: string
  description_ecommerce?: string
  purchase_line_warn?: string
  purchase_line_warn_msg?: string
  invoice_policy?: "order" | "delivery"
}

interface ProductModalProps {
  product: Product | null
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
}

interface PurchaseRecord {
  id: string
  vendor: string
  quantity: number
  price: number
  currency: string
  delivery: number
}


export function ProductModal({ product, isOpen, onClose, onSuccess }: ProductModalProps) {
  const { t, i18n } = useTranslation()
  const { isCollapsed } = useSidebar()
  const isRTL = i18n.dir() === "rtl"
  const { colors } = useTheme()
  const [activeTab, setActiveTab] = useState("general")
  const [attributes, setAttributes] = useState<string[]>([""])
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [toast, setToast] = useState<{ text: string; state: 'success' | 'error' } | null>(null)
  const [purchaseRecords, setPurchaseRecords] = useState<PurchaseRecord[]>([
    { id: "1", vendor: "", quantity: 0, price: 0, currency: "USD", delivery: 0 },
  ])
  const [selectedProductType, setSelectedProductType] = useState("Goods")
  const [dirty, setDirty] = useState(false)

  // Data for dropdowns
  const [taxes, setTaxes] = useState<Array<{ id: number; name: string }>>([])
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([])
  const [products, setProducts] = useState<Array<{ id: number; name: string }>>([])
  const [productTags, setProductTags] = useState<Array<{ id: number; name: string }>>([])
  const [websites, setWebsites] = useState<Array<{ id: number; name: string }>>([])
  const [posCategories, setPosCategories] = useState<Array<{ id: number; name: string }>>([])

  const [form, setForm] = useState({
    name: "",
    default_code: "",
    list_price: 0,
    standard_price: 0,
    barcode: "",
    image_512: "" as string | undefined,
    invoice_policy: "order" as "order" | "delivery",
    taxes_id: [] as number[],
    supplier_taxes_id: [] as number[],
    is_storable: false,
    categ_id: null as number | null,
    optional_product_ids: [] as number[],
    accessory_product_ids: [] as number[],
    alternative_product_ids: [] as number[],
    product_tag_ids: [] as number[],
    website_id: null as number | null,
    pos_categ_ids: [] as number[],
    out_of_stock_message: "",
    is_published: false,
    allow_out_of_stock_order: false,
    description_purchase: "",
    description_ecommerce: "",
    purchase_line_warn: "no-message",
    purchase_line_warn_msg: "",
  })
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // Fetch dropdown data
  useEffect(() => {
    if (!isOpen) return
    const sessionId = getSessionId()
    if (!sessionId) return

    const fetchData = async () => {
      try {
        const headers = { 
          'Content-Type': 'application/json', 
          ...getOdooHeaders() 
        }
        const body = JSON.stringify({ sessionId })

        const [taxesRes, categoriesRes, productsRes, tagsRes, websitesRes, posRes] = await Promise.all([
          fetch(`${API_CONFIG.BACKEND_BASE_URL}/account-taxes`, { method: 'POST', headers, body }),
          fetch(`${API_CONFIG.BACKEND_BASE_URL}/categories`, { method: 'POST', headers, body }),
          fetch(`${API_CONFIG.BACKEND_BASE_URL}/product-templates`, { method: 'POST', headers, body }),
          fetch(`${API_CONFIG.BACKEND_BASE_URL}/product-tags`, { method: 'POST', headers, body }),
          fetch(`${API_CONFIG.BACKEND_BASE_URL}/websites`, { method: 'POST', headers, body }),
          fetch(`${API_CONFIG.BACKEND_BASE_URL}/pos-categories`, { method: 'POST', headers, body }),
        ])

        const [taxesData, categoriesData, productsData, tagsData, websitesData, posData] = await Promise.all([
          taxesRes.json(),
          categoriesRes.json(),
          productsRes.json(),
          tagsRes.json(),
          websitesRes.json(),
          posRes.json(),
        ])

        if (taxesData.success) setTaxes(taxesData.taxes || [])
        if (categoriesData.success) setCategories(categoriesData.categories || [])
        if (productsData.success) setProducts(productsData.productTemplates || productsData.products || [])
        if (tagsData.success) setProductTags(tagsData.tags || [])
        if (websitesData.success) setWebsites(websitesData.websites || [])
        if (posData.success) setPosCategories(posData.posCategories || [])
      } catch (error) {
        console.error('Error fetching dropdown data:', error)
      }
    }

    fetchData()
  }, [isOpen])

  useEffect(() => {
    if (isOpen) {
      if (product) {
        const categId = Array.isArray(product.categ_id) ? product.categ_id[0] : product.categ_id
        setForm({
          name: product.name || "",
          default_code: product.default_code || "",
          list_price: Number(product.list_price) || 0,
          standard_price: Number(product.standard_price) || 0,
          barcode: product.barcode || "",
          image_512: product.image_512,
          invoice_policy: (product.invoice_policy === "delivery" ? "delivery" : "order") as "order" | "delivery",
          taxes_id: product.taxes_id || [],
          supplier_taxes_id: product.supplier_taxes_id || [],
          is_storable: product.is_storable ?? false,
          categ_id: categId || null,
          optional_product_ids: product.optional_product_ids || [],
          accessory_product_ids: product.accessory_product_ids || [],
          alternative_product_ids: product.alternative_product_ids || [],
          product_tag_ids: product.product_tag_ids || [],
          website_id: product.website_id || null,
          pos_categ_ids: product.pos_categ_ids || [],
          out_of_stock_message: product.out_of_stock_message || "",
          is_published: product.is_published ?? false,
          allow_out_of_stock_order: product.allow_out_of_stock_order ?? false,
          description_purchase: product.description_purchase || "",
          description_ecommerce: product.description_ecommerce || "",
          purchase_line_warn: product.purchase_line_warn || "no-message",
          purchase_line_warn_msg: product.purchase_line_warn_msg || "",
        })
      } else {
        // Reset form for new product
        setForm({
          name: "",
          default_code: "",
          list_price: 0,
          standard_price: 0,
          barcode: "",
          image_512: undefined,
          invoice_policy: "order" as "order" | "delivery",
          taxes_id: [],
          supplier_taxes_id: [],
          is_storable: false,
          categ_id: null,
          optional_product_ids: [],
          accessory_product_ids: [],
          alternative_product_ids: [],
          product_tag_ids: [],
          website_id: null,
          pos_categ_ids: [],
          out_of_stock_message: "",
          is_published: false,
          allow_out_of_stock_order: false,
          description_purchase: "",
          description_ecommerce: "",
          purchase_line_warn: "no-message",
          purchase_line_warn_msg: "",
        })
      }
      setDirty(false)
    }
  }, [isOpen, product])

  const productTypes = ["Goods", "Service", "Combo"]
  const currencyOptions = ["USD", "EUR", "GBP", "CAD", "AUD"]
  const warningMessages = ["No Message", "Warning", "Blocking Message"]
  const warningValues = ["no-message", "warning", "block"]

  const gradientButtonClasses =
    "inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-lg bg-[#5268ED] hover:bg-[#4457cf] transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5268ED] focus-visible:ring-offset-2"

  const addAttribute = () => {
    setAttributes([...attributes, ""])
  }

  const updateAttribute = (index: number, value: string) => {
    const newAttributes = [...attributes]
    newAttributes[index] = value
    setAttributes(newAttributes)
  }

  const removeAttribute = (index: number) => {
    if (attributes.length > 1) {
      setAttributes(attributes.filter((_, i) => i !== index))
    }
  }

  const addPurchaseRecord = () => {
    const newRecord: PurchaseRecord = {
      id: Date.now().toString(),
      vendor: "",
      quantity: 0,
      price: 0,
      currency: "USD",
      delivery: 0,
    }
    setPurchaseRecords([...purchaseRecords, newRecord])
  }

  // Generate barcode image URL
  const generateBarcodeUrl = (code: string) => {
    if (!code) return null
    // Using a simple barcode generator service - in production, use a proper barcode library
    return `https://barcode.tec-it.com/barcode.ashx?data=${encodeURIComponent(code)}&code=Code128&translate-esc=on`
  }

  const updatePurchaseRecord = (id: string, field: keyof PurchaseRecord, value: string | number) => {
    setPurchaseRecords(purchaseRecords.map((record) => (record.id === id ? { ...record, [field]: value } : record)))
  }

  const removePurchaseRecord = (id: string) => {
    if (purchaseRecords.length > 1) {
      setPurchaseRecords(purchaseRecords.filter((record) => record.id !== id))
    }
  }

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = "unset"
    }

    return () => {
      document.body.style.overflow = "unset"
    }
  }, [isOpen])

  const setDirtyTrue = () => !dirty && setDirty(true)

  const getSessionId = () => localStorage.getItem('sessionId') || sessionStorage.getItem('sessionId')
  const getOdooHeaders = (): Record<string, string> => {
    const rawBase = 'https://egy.thetalenter.net'
    const db = 'odoodb1'
    const headers: Record<string, string> = {}
    if (rawBase) headers['x-odoo-base'] = rawBase
    if (db) headers['x-odoo-db'] = db
    return headers
  }

  const handleSaveClick = () => {
    setShowConfirmModal(true)
  }

  const handleSave = async () => {
    setShowConfirmModal(false)
    try {
      const sessionId = getSessionId()
      if (!sessionId) {
        console.error('No session ID')
        setToast({ text: 'No session ID found. Please log in again.', state: 'error' })
        return
      }
      const values: any = {
        name: form.name,
        default_code: form.default_code,
        list_price: form.list_price,
        standard_price: form.standard_price,
        barcode: form.barcode,
        invoice_policy: form.invoice_policy,
        taxes_id: form.taxes_id.length > 0 ? [[6, 0, form.taxes_id]] : [[5]],
        supplier_taxes_id: form.supplier_taxes_id.length > 0 ? [[6, 0, form.supplier_taxes_id]] : [[5]],
        is_storable: form.is_storable,
        categ_id: form.categ_id || false,
        optional_product_ids: form.optional_product_ids.length > 0 ? [[6, 0, form.optional_product_ids]] : [[5]],
        accessory_product_ids: form.accessory_product_ids.length > 0 ? [[6, 0, form.accessory_product_ids]] : [[5]],
        alternative_product_ids: form.alternative_product_ids.length > 0 ? [[6, 0, form.alternative_product_ids]] : [[5]],
        product_tag_ids: form.product_tag_ids.length > 0 ? [[6, 0, form.product_tag_ids]] : [[5]],
        website_id: form.website_id || false,
        pos_categ_ids: form.pos_categ_ids.length > 0 ? [[6, 0, form.pos_categ_ids]] : [[5]],
        out_of_stock_message: form.out_of_stock_message,
        is_published: form.is_published,
        allow_out_of_stock_order: form.allow_out_of_stock_order,
        description_purchase: form.description_purchase,
        description_ecommerce: form.description_ecommerce,
        purchase_line_warn: form.purchase_line_warn,
        purchase_line_warn_msg: form.purchase_line_warn_msg,
      }
      if (form.image_512) {
        // Accept both raw base64 or data URL; strip header if present
        const match = /^data:[^;]+;base64,(.*)$/i.exec(form.image_512)
        values.image_512 = match ? match[1] : form.image_512
      }

      let res, data
      if (product?.id) {
        // Update existing product
        res = await fetch(`${API_CONFIG.BACKEND_BASE_URL}/product-templates/${product.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...getOdooHeaders() },
          body: JSON.stringify({ sessionId, values })
        })
        data = await res.json()
        if (!res.ok || !data.success) {
          throw new Error(data?.message || 'Save failed')
        }

        // Check if workflow was triggered
        if (data.requiresApproval) {
          setToast({ text: 'Changes submitted for approval', state: 'success' })
        } else {
          setToast({ text: 'Changes saved successfully', state: 'success' })
        }
      } else {
        // Create new product
        res = await fetch(`${API_CONFIG.BACKEND_BASE_URL}/product-templates`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...getOdooHeaders() },
          body: JSON.stringify({ sessionId, values })
        })
        data = await res.json()
        if (!res.ok || !data.success) {
          throw new Error(data?.message || 'Create failed')
        }

        // Check if workflow was triggered
        if (data.requiresApproval) {
          setToast({ text: 'Product submitted for approval', state: 'success' })
        } else {
          setToast({ text: 'Product created successfully', state: 'success' })
        }
      }
      
      setDirty(false)
      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess()
      }
      // Don't close modal - let user continue editing if needed
    } catch (err: any) {
      console.error('Save product failed:', err)
      setToast({ text: err?.message || 'Failed to save changes', state: 'error' })
    }
  }

  const onPickImage = () => fileInputRef.current?.click()
  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      // Keep data URL for preview; backend will strip header
      setForm(prev => ({ ...prev, image_512: result }))
      setDirtyTrue()
    }
    reader.readAsDataURL(file)
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50"
      style={{
        [isRTL ? "marginRight" : "marginLeft"]: isCollapsed ? "5rem" : "16rem",
        background: "rgba(0,0,0,0.4)",
        transition: "margin 0.3s ease",
      }}
    >
      <div
        className="sticky top-0 z-10 flex items-center justify-between px-8 py-4 border-b"
        style={{ borderColor: colors.border, background: colors.background }}
      >
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg hover:shadow-sm transition-all"
            style={{ color: colors.textPrimary, background: colors.mutedBg }}
            onMouseEnter={(e) => (e.currentTarget.style.background = colors.border)}
            onMouseLeave={(e) => (e.currentTarget.style.background = colors.mutedBg)}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t("Back")}</span>
          </button>
          <div className="h-6 w-px" style={{ background: colors.border }}></div>
          <h1 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>
            {product?.name || "New Product"}
          </h1>
        </div>
        <button
          onClick={handleSaveClick}
          disabled={!dirty}
          className={gradientButtonClasses}
          style={{ opacity: dirty ? 1 : 0.5, cursor: dirty ? "pointer" : "not-allowed" }}
        >
          {t("Save Changes")}
        </button>
      </div>

      <div className="flex h-full" style={{ background: colors.background }}>
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Horizontal Tabs */}
          <div className="border-b" style={{ borderColor: colors.border, background: colors.card }}>
            <nav className="flex px-8 gap-1">
              {[
                { id: "general", label: t("General Information") },
                { id: "attributes", label: t("Attributes & Variants") },
                { id: "sales", label: t("Sales") },
                { id: "purchase", label: t("Purchase") },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="px-4 py-3 text-sm font-medium border-b-2 transition-all"
                  style={{
                    borderColor: activeTab === tab.id ? colors.action : "transparent",
                    color: activeTab === tab.id ? colors.textPrimary : colors.textSecondary,
                    background: activeTab === tab.id ? colors.mutedBg : "transparent",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex-1 overflow-y-auto px-8 py-6" style={{ marginBottom: '2rem' }}>
            {/* General Information Tab */}
            {activeTab === "general" && (
              <div className="space-y-6 max-w-4xl">
                <div
                  className="rounded-xl p-5 border"
                  style={{ border: `1px solid ${colors.border}`, background: colors.card }}
                >
                  <h3 className="text-sm font-semibold mb-4" style={{ color: colors.textPrimary }}>
                    {t("Product Details")}
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <CustomInput
                        label={t("Name")}
                        type="text"
                        value={form.name}
                        onChange={(v) => { setForm({ ...form, name: v }); setDirtyTrue() }}
                        placeholder={t("Enter product name")}
                      />
                    </div>
                    <div>
                      <NewCustomDropdown
                        key={`product-type-${selectedProductType}`}
                        label={t("Product Type")}
                        values={productTypes}
                        type="single"
                        defaultValue={selectedProductType}
                        onChange={(v) => {
                          setSelectedProductType(v as string)
                          setDirtyTrue()
                        }}
                        placeholder={t("Select product type")}
                      />
                    </div>

                    <div>
                      <NewCustomDropdown
                        key={`invoice-policy-${form.invoice_policy}`}
                        label={t("Invoicing Policy")}
                        values={["Ordered quantities", "Delivered quantities"]}
                        type="single"
                        defaultValue={
                          form.invoice_policy === "delivery" 
                            ? "Delivered quantities" 
                            : "Ordered quantities"
                        }
                        onChange={(v) => {
                          const selectedValue = v === "Delivered quantities" ? "delivery" : "order"
                          setForm({ ...form, invoice_policy: selectedValue })
                          setDirtyTrue()
                        }}
                        placeholder={t("Select invoicing policy")}
                      />
                    </div>

                    <div className="col-span-2">
                      <div className="flex items-center gap-8">
                        <IOSCheckbox
                          checked={form.is_storable}
                          onChange={(v) => {
                            setForm({ ...form, is_storable: v })
                            setDirtyTrue()
                          }}
                          label={t("Track Inventory")}
                        />
                      </div>
                    </div>

                    <div>
                      <CustomInput
                        label={t("Sales Price")}
                        type="number"
                        value={String(form.list_price || "")}
                        onChange={(v) => { setForm({ ...form, list_price: Number(v) || 0 }); setDirtyTrue() }}
                        placeholder={t("Enter sales price")}
                      />
                    </div>

                    <div>
                      <NewCustomDropdown
                        key={`sales-tax-${taxes.length}-${form.taxes_id.length > 0 ? form.taxes_id.join(',') : 'empty'}`}
                        label={t("Sales Tax")}
                        values={taxes.map(t => t.name)}
                        type="multi"
                        defaultValue={taxes.length > 0 ? taxes.filter(t => form.taxes_id.includes(t.id)).map(t => t.name) : []}
                        onChange={(v) => {
                          const selectedNames = v as string[]
                          const selectedIds = taxes.filter(t => selectedNames.includes(t.name)).map(t => t.id)
                          setForm({ ...form, taxes_id: selectedIds })
                          setDirtyTrue()
                        }}
                        placeholder={t("Select tax rates")}
                      />
                    </div>

                    <div>
                      <CustomInput
                        label={t("Cost")}
                        type="number"
                        value={String(form.standard_price || "")}
                        onChange={(v) => { setForm({ ...form, standard_price: Number(v) || 0 }); setDirtyTrue() }}
                        placeholder={t("Enter cost")}
                      />
                    </div>

                    <div>
                      <NewCustomDropdown
                        key={`purchase-tax-${taxes.length}-${form.supplier_taxes_id.length > 0 ? form.supplier_taxes_id.join(',') : 'empty'}`}
                        label={t("Purchase Tax")}
                        values={taxes.map(t => t.name)}
                        type="multi"
                        defaultValue={taxes.length > 0 ? taxes.filter(t => form.supplier_taxes_id.includes(t.id)).map(t => t.name) : []}
                        onChange={(v) => {
                          const selectedNames = v as string[]
                          const selectedIds = taxes.filter(t => selectedNames.includes(t.name)).map(t => t.id)
                          setForm({ ...form, supplier_taxes_id: selectedIds })
                          setDirtyTrue()
                        }}
                        placeholder={t("Select tax rates")}
                      />
                    </div>

                    <div>
                      <NewCustomDropdown
                        key={`category-${categories.length}-${form.categ_id || 'none'}`}
                        label={t("Category")}
                        values={categories.map(c => c.name)}
                        type="single"
                        defaultValue={categories.length > 0 && form.categ_id ? categories.find(c => c.id === form.categ_id)?.name : undefined}
                        onChange={(v) => {
                          const selectedName = v as string
                          const selectedId = categories.find(c => c.name === selectedName)?.id || null
                          setForm({ ...form, categ_id: selectedId })
                          setDirtyTrue()
                        }}
                        placeholder={t("Select category")}
                      />
                    </div>

                    <div>
                      <CustomInput
                        label={t("Item ID")}
                        type="text"
                        value={product?.id ? String(product.id) : ""}
                        onChange={() => {}}
                        placeholder=""
                      />
                    </div>

                    <div>
                      <CustomInput
                        label={t("Reference")}
                        type="text"
                        value={form.default_code}
                        onChange={(v) => { setForm({ ...form, default_code: v }); setDirtyTrue() }}
                        placeholder={t("Enter reference")}
                      />
                    </div>

                    <div>
                      <CustomInput
                        label={t("Barcode")}
                        type="text"
                        value={form.barcode}
                        onChange={(v) => { setForm({ ...form, barcode: v }); setDirtyTrue() }}
                        placeholder={t("Enter barcode")}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Attributes & Variants Tab */}
            {activeTab === "attributes" && (
              <div className="space-y-6 max-w-4xl">
                <div
                  className="rounded-xl p-5 border"
                  style={{ border: `1px solid ${colors.border}`, background: colors.card }}
                >
                  <div className="flex items-center justify-end mb-6">
                    <button
                      onClick={() => {
                        addAttribute()
                        setDirtyTrue()
                      }}
                      className={gradientButtonClasses}
                    >
                      <Plus className="w-4 h-4" />
                      {t("Add Attribute")}
                    </button>
                  </div>

                  <div className="space-y-4">
                    {attributes.map((attribute, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-4 p-4 rounded-lg transition-colors"
                        style={{ border: `1px solid ${colors.border}`, background: colors.card }}
                      >
                        <div className="flex-1">
                          <CustomInput
                            label=""
                            type="text"
                            value={attribute}
                            onChange={(v) => {
                              updateAttribute(index, v)
                              setDirtyTrue()
                            }}
                            placeholder={t("Enter attribute name")}
                          />
                        </div>
                        {attributes.length > 1 && (
                          <button
                            onClick={() => {
                              removeAttribute(index)
                              setDirtyTrue()
                            }}
                            className="inline-flex items-center justify-center p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Sales Tab */}
            {activeTab === "sales" && (
              <div className="space-y-6 max-w-4xl">
                <div
                  className="rounded-xl p-5 border"
                  style={{ border: `1px solid ${colors.border}`, background: colors.card }}
                >
                  {/* Upsell & Cross-Sell */}
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold mb-4" style={{ color: colors.textPrimary }}>
                      {t("Upsell & Cross-Sell")}
                    </h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <NewCustomDropdown
                          key={`optional-products-${products.length}-${form.optional_product_ids.length > 0 ? form.optional_product_ids.join(',') : 'empty'}`}
                          label={t("Optional Products")}
                          values={products.map(p => p.name)}
                          type="multi"
                          defaultValue={products.length > 0 ? products.filter(p => form.optional_product_ids.includes(p.id)).map(p => p.name) : []}
                          onChange={(v) => {
                            const selectedNames = v as string[]
                            const selectedIds = products.filter(p => selectedNames.includes(p.name)).map(p => p.id)
                            setForm({ ...form, optional_product_ids: selectedIds })
                            setDirtyTrue()
                          }}
                          placeholder={t("Select products")}
                        />
                      </div>
                      <div>
                        <NewCustomDropdown
                          key={`accessory-products-${products.length}-${form.accessory_product_ids.length > 0 ? form.accessory_product_ids.join(',') : 'empty'}`}
                          label={t("Accessory Products")}
                          values={products.map(p => p.name)}
                          type="multi"
                          defaultValue={products.length > 0 ? products.filter(p => form.accessory_product_ids.includes(p.id)).map(p => p.name) : []}
                          onChange={(v) => {
                            const selectedNames = v as string[]
                            const selectedIds = products.filter(p => selectedNames.includes(p.name)).map(p => p.id)
                            setForm({ ...form, accessory_product_ids: selectedIds })
                            setDirtyTrue()
                          }}
                          placeholder={t("Select products")}
                        />
                      </div>
                      <div>
                        <NewCustomDropdown
                          key={`alternative-products-${products.length}-${form.alternative_product_ids.length > 0 ? form.alternative_product_ids.join(',') : 'empty'}`}
                          label={t("Alternative Products")}
                          values={products.map(p => p.name)}
                          type="multi"
                          defaultValue={products.length > 0 ? products.filter(p => form.alternative_product_ids.includes(p.id)).map(p => p.name) : []}
                          onChange={(v) => {
                            const selectedNames = v as string[]
                            const selectedIds = products.filter(p => selectedNames.includes(p.name)).map(p => p.id)
                            setForm({ ...form, alternative_product_ids: selectedIds })
                            setDirtyTrue()
                          }}
                          placeholder={t("Select products")}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Ecommerce Shop */}
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold mb-4" style={{ color: colors.textPrimary }}>
                      {t("Ecommerce Shop")}
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <NewCustomDropdown
                          key={`tags-${productTags.length}-${form.product_tag_ids.length > 0 ? form.product_tag_ids.join(',') : 'empty'}`}
                          label={t("Tags")}
                          values={productTags.map(t => t.name)}
                          type="multi"
                          defaultValue={productTags.length > 0 ? productTags.filter(t => form.product_tag_ids.includes(t.id)).map(t => t.name) : []}
                          onChange={(v) => {
                            const selectedNames = v as string[]
                            const selectedIds = productTags.filter(t => selectedNames.includes(t.name)).map(t => t.id)
                            setForm({ ...form, product_tag_ids: selectedIds })
                            setDirtyTrue()
                          }}
                          placeholder={t("Select tags")}
                        />
                      </div>
                      <div>
                        <NewCustomDropdown
                          key={`website-${websites.length}-${form.website_id || 'none'}`}
                          label={t("Website")}
                          values={websites.map(w => w.name)}
                          type="single"
                          defaultValue={websites.length > 0 && form.website_id ? websites.find(w => w.id === form.website_id)?.name : undefined}
                          onChange={(v) => {
                            const selectedName = v as string
                            const selectedId = websites.find(w => w.name === selectedName)?.id || null
                            setForm({ ...form, website_id: selectedId })
                            setDirtyTrue()
                          }}
                          placeholder={t("Select website")}
                        />
                      </div>
                      <div>
                        <NewCustomDropdown
                          key={`pos-categories-${posCategories.length}-${form.pos_categ_ids.length > 0 ? form.pos_categ_ids.join(',') : 'empty'}`}
                          label={t("Categories")}
                          values={posCategories.map(c => c.name)}
                          type="multi"
                          defaultValue={posCategories.length > 0 ? posCategories.filter(c => form.pos_categ_ids.includes(c.id)).map(c => c.name) : []}
                          onChange={(v) => {
                            const selectedNames = v as string[]
                            const selectedIds = posCategories.filter(c => selectedNames.includes(c.name)).map(c => c.id)
                            setForm({ ...form, pos_categ_ids: selectedIds })
                            setDirtyTrue()
                          }}
                          placeholder={t("Select categories")}
                        />
                      </div>
                      <div>
                        <CustomTextarea
                          value={form.out_of_stock_message}
                          onChange={(v) => {
                            setForm({ ...form, out_of_stock_message: v })
                            setDirtyTrue()
                          }}
                          label={t("Out of Stock Message")}
                          placeholder={t("Enter out of stock message")}
                          minRows={2}
                          maxRows={4}
                        />
                      </div>
                    </div>

                    <div className="mt-4 space-y-3">
                      <IOSCheckbox
                        checked={form.is_published}
                        onChange={(v) => {
                          setForm({ ...form, is_published: v })
                          setDirtyTrue()
                        }}
                        label={t("Is Published")}
                      />
                      <IOSCheckbox
                        checked={form.allow_out_of_stock_order}
                        onChange={(v) => {
                          setForm({ ...form, allow_out_of_stock_order: v })
                          setDirtyTrue()
                        }}
                        label={t("Continue selling when out-of-stock")}
                      />
                    </div>
                  </div>

                  {/* Ecommerce Media */}
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold mb-4" style={{ color: colors.textPrimary }}>
                      {t("Ecommerce Media")}
                    </h4>
                    <div
                      className="w-full h-40 border-2 border-dashed rounded-lg flex flex-col items-center justify-center transition-colors cursor-pointer overflow-hidden"
                      style={{ borderColor: colors.border, background: colors.card }}
                      onMouseEnter={(e) => (e.currentTarget.style.borderColor = colors.action)}
                      onMouseLeave={(e) => (e.currentTarget.style.borderColor = colors.border)}
                      onClick={onPickImage}
                    >
                      {form.image_512 ? (
                        <img src={form.image_512.startsWith('data:') ? form.image_512 : `data:image/png;base64,${form.image_512}`}
                          alt={product?.name || "Product"}
                          className="object-contain w-full h-full" />
                      ) : (
                        <>
                          <Upload className="w-8 h-8 mb-2" style={{ color: colors.textSecondary, opacity: 0.6 }} />
                          <span className="text-xs font-medium" style={{ color: colors.textSecondary, opacity: 0.8 }}>
                            {t("Add Media")}
                          </span>
                        </>
                      )}
                      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
                    </div>
                  </div>

                  {/* Descriptions */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <CustomTextarea
                      value={form.description_purchase}
                      onChange={(v) => {
                        setForm({ ...form, description_purchase: v })
                        setDirtyTrue()
                      }}
                      label={t("Quotation Description")}
                      placeholder={t("Enter quotation description")}
                      minRows={3}
                      maxRows={6}
                    />
                    <CustomTextarea
                      value={form.description_ecommerce}
                      onChange={(v) => {
                        setForm({ ...form, description_ecommerce: v })
                        setDirtyTrue()
                      }}
                      label={t("Ecommerce Description")}
                      placeholder={t("Enter ecommerce description")}
                      minRows={3}
                      maxRows={6}
                    />
                  </div>

                  {/* Warning Message */}
                  <div>
                    <NewCustomDropdown
                      key={`warning-${form.purchase_line_warn}`}
                      label={t("Warning Message")}
                      values={warningMessages}
                      type="single"
                      defaultValue={warningValues.indexOf(form.purchase_line_warn) >= 0 ? warningMessages[warningValues.indexOf(form.purchase_line_warn)] : warningMessages[0]}
                      onChange={(v) => {
                        const selectedIndex = warningMessages.indexOf(v as string)
                        const selectedValue = selectedIndex >= 0 ? warningValues[selectedIndex] : "no-message"
                        setForm({ ...form, purchase_line_warn: selectedValue })
                        setDirtyTrue()
                      }}
                      placeholder={t("Select warning message")}
                    />
                    {form.purchase_line_warn !== "no-message" && (
                      <div className="mt-4">
                        <CustomTextarea
                          value={form.purchase_line_warn_msg}
                          onChange={(v) => {
                            setForm({ ...form, purchase_line_warn_msg: v })
                            setDirtyTrue()
                          }}
                          label={t("Warning Message Text")}
                          placeholder={t("Enter warning message")}
                          minRows={2}
                          maxRows={4}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Purchase Tab */}
            {activeTab === "purchase" && (
              <div className="space-y-6 max-w-5xl">
                <div
                  className="rounded-xl p-5 border"
                  style={{ border: `1px solid ${colors.border}`, background: colors.card }}
                >
                  <div className="flex items-center justify-end mb-6">
                    <button
                      onClick={() => {
                        addPurchaseRecord()
                        setDirtyTrue()
                      }}
                      className={gradientButtonClasses}
                    >
                      <Plus className="w-4 h-4" />
                      {t("Add Record")}
                    </button>
                  </div>

                  <div className="space-y-4">
                    {purchaseRecords.map((record) => (
                      <div
                        key={record.id}
                        className="grid grid-cols-6 gap-4 p-4 rounded-lg transition-colors"
                        style={{ border: `1px solid ${colors.border}` }}
                      >
                        <div>
                          <CustomInput
                            label={t("Vendor")}
                            type="text"
                            value={record.vendor}
                            onChange={(v) => {
                              updatePurchaseRecord(record.id, "vendor", v)
                              setDirtyTrue()
                            }}
                            placeholder={t("Enter vendor")}
                          />
                        </div>
                        <div>
                          <CustomInput
                            label={t("Quantity")}
                            type="number"
                            value={String(record.quantity || "")}
                            onChange={(v) => {
                              updatePurchaseRecord(record.id, "quantity", Number(v) || 0)
                              setDirtyTrue()
                            }}
                            placeholder={t("Enter quantity")}
                          />
                        </div>
                        <div>
                          <CustomInput
                            label={t("Price")}
                            type="number"
                            value={String(record.price || "")}
                            onChange={(v) => {
                              updatePurchaseRecord(record.id, "price", Number(v) || 0)
                              setDirtyTrue()
                            }}
                            placeholder={t("Enter price")}
                          />
                        </div>
                        <div>
                          <NewCustomDropdown
                            key={`currency-${record.id}-${record.currency}`}
                            label={t("Currency")}
                            values={currencyOptions}
                            type="single"
                            defaultValue={record.currency}
                            onChange={(value) => {
                              updatePurchaseRecord(record.id, "currency", value as string)
                              setDirtyTrue()
                            }}
                            placeholder={t("Select currency")}
                          />
                        </div>
                        <div>
                          <CustomInput
                            label={t("Delivery")}
                            type="number"
                            value={String(record.delivery || "")}
                            onChange={(v) => {
                              updatePurchaseRecord(record.id, "delivery", Number(v) || 0)
                              setDirtyTrue()
                            }}
                            placeholder={t("Enter delivery")}
                          />
                        </div>
                        <div className="flex items-end">
                          {purchaseRecords.length > 1 && (
                            <button
                              onClick={() => {
                                removePurchaseRecord(record.id)
                                setDirtyTrue()
                              }}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="w-80 border-l overflow-y-auto" style={{ background: colors.card, borderColor: colors.border }}>
          <div className="p-6 sticky top-0">
            <h3 className="text-xs font-semibold uppercase tracking-wide mb-4" style={{ color: colors.textSecondary }}>
              {t("Product Preview")}
            </h3>

            {/* Product Image */}
            <div
              className="w-full aspect-square rounded-xl mb-4 flex items-center justify-center overflow-hidden border"
              style={{ background: colors.background, borderColor: colors.border }}
            >
              {product?.image_512 ? (
                <img
                  src={`data:image/webp;base64,${product.image_512}`}
                  alt={product?.name || "Product"}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-center p-6">
                  <Upload className="w-12 h-12 mx-auto mb-2" style={{ color: colors.textSecondary, opacity: 0.3 }} />
                  <p className="text-xs" style={{ color: colors.textSecondary, opacity: 0.6 }}>
                    {t("No image")}
                  </p>
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium mb-1" style={{ color: colors.textSecondary }}>
                  {t("Product Name")}
                </p>
                <p className="text-sm font-semibold" style={{ color: colors.textPrimary }}>
                  {product?.name || "New Product"}
                </p>
              </div>

              {product.barcode && (
                <div>
                  <p className="text-xs font-medium mb-2" style={{ color: colors.textSecondary }}>
                    {t("Barcode")}
                  </p>
                  <div
                    className="rounded-lg p-3 flex items-center justify-center"
                    style={{ background: colors.background }}
                  >
                    {generateBarcodeUrl(product.barcode) && (
                      <img
                        src={generateBarcodeUrl(product.barcode)! || "/placeholder.svg"}
                        alt={`Barcode: ${product.barcode}`}
                        className="h-12 object-contain"
                      />
                    )}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t" style={{ borderColor: colors.border }}>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="font-medium mb-1" style={{ color: colors.textSecondary }}>
                      {t("Available")}
                    </p>
                    <p className="font-semibold" style={{ color: colors.textPrimary }}>
                      {product.qty_available}
                    </p>
                  </div>
                  <div>
                    <p className="font-medium mb-1" style={{ color: colors.textSecondary }}>
                      {t("Forecasted")}
                    </p>
                    <p className="font-semibold" style={{ color: colors.textPrimary }}>
                      {product.virtual_available}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t" style={{ borderColor: colors.border }}>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span style={{ color: colors.textSecondary }}>{t("Sales Price")}</span>
                    <span className="font-semibold" style={{ color: colors.textPrimary }}>
                      ${product.list_price.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: colors.textSecondary }}>{t("Cost")}</span>
                    <span className="font-semibold" style={{ color: colors.textPrimary }}>
                      ${product.standard_price.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t" style={{ borderColor: colors.border }}>
                    <span className="font-medium" style={{ color: colors.textSecondary }}>
                      {t("Margin")}
                    </span>
                    <span className="font-bold" style={{ color: colors.action }}>
                      ${(product.list_price - product.standard_price).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleSave}
        title="Warning"
        message="Are you sure you want to submit these changes?"
      />

      {/* Toast Notification */}
      {toast && (
        <Toast
          text={toast.text}
          state={toast.state}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}
