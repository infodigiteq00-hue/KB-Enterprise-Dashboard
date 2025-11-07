// "use client";
// import { useState, useMemo, useEffect } from "react";
// import { ShoppingCart, Edit2, Trash2, Save, X, ChevronDown, Filter, AlertTriangle } from 'lucide-react';
// import { dbOperations } from '@/lib/supabase';

// export default function SalesInventory({ data = [], onRefresh = () => { } }) {
//   const [showSaleForm, setShowSaleForm] = useState(false);
//   const [selectedProduct, setSelectedProduct] = useState(null);
//   const [editingInventoryProduct, setEditingInventoryProduct] = useState(null);
//   const [editingSalesRecord, setEditingSalesRecord] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [sortField, setSortField] = useState("brand_name");
//   const [sortDirection, setSortDirection] = useState("asc");
//   const [minLength, setMinLength] = useState("");
//   const [maxLength, setMaxLength] = useState("");
//   const [searchBrand, setSearchBrand] = useState("");
//   const [searchProduct, setSearchProduct] = useState("");
//   const [showBrandDropdown, setShowBrandDropdown] = useState(false);
//   const [showProductDropdown, setShowProductDropdown] = useState(false);
//   const [showLowStockOnly, setShowLowStockOnly] = useState(false); // ✅ NEW: Low stock filter state

//   // Use real data from props (comes from database)
//   const products = data || [];
//   const [salesData, setSalesData] = useState([]);

//   // ✅ FIXED: Updated saleData state to use 'id' instead of 'sale_id'
//   const [saleData, setSaleData] = useState({
//     id: "",                          // ✅ CHANGED: 'sale_id' → 'id'
//     customer: "",
//     customer_details: "",
//     product_brand: "",
//     product_name: "",
//     requested: "",
//     sold: "",
//     price_meter: "",
//     subtotal: "",
//     total_amount: "",
//     date: new Date().toISOString().split('T')[0],
//     remarks: "",
//   });

//   // Load sales data on component mount
//   useEffect(() => {
//     loadSalesData();
//   }, []);

//   const loadSalesData = async () => {
//     try {
//       const { data: salesRecords, error } = await dbOperations.getSalesRecords();
//       if (error) {
//         console.error('Error loading sales records:', error);
//       } else {
//         setSalesData(salesRecords || []);
//       }
//     } catch (error) {
//       console.error('Error loading sales data:', error);
//     }
//   };

//   const uniqueProducts = [
//     ...new Set(products.map((item) => item.product_name).filter(Boolean)),
//   ];

//   const uniqueBrands = [
//     ...new Set(products.map((item) => item.brand_name).filter(Boolean)),
//   ];

//   // Handle sorting functionality
//   const handleSort = (field) => {
//     if (sortField === field) {
//       setSortDirection(sortDirection === "asc" ? "desc" : "asc");
//     } else {
//       setSortField(field);
//       setSortDirection("asc");
//     }
//   };

//   // ✅ UPDATED: Added low stock filter to the filtering logic
//   const sortedAndFilteredProducts = useMemo(() => {
//     const safeProducts = products || [];
//     let result = [...safeProducts];

//     result = result.filter((product) => {
//       const brandMatch = searchBrand.trim() === "" ||
//         (product.brand_name && product.brand_name.toLowerCase().includes(searchBrand.toLowerCase().trim()));

//       const productMatch = searchProduct.trim() === "" ||
//         (product.product_name && product.product_name.toLowerCase().includes(searchProduct.toLowerCase().trim()));

//       const min = minLength !== "" ? parseFloat(minLength) : 0;
//       const max = maxLength !== "" ? parseFloat(maxLength) : Infinity;
//       const lengthMatch = product.available_length >= min && product.available_length <= max;

//       // ✅ NEW: Low stock filter
//       const lowStockMatch = !showLowStockOnly || product.status === "Low Stock";

//       return brandMatch && productMatch && lengthMatch && lowStockMatch;
//     });

//     result.sort((a, b) => {
//       const fieldA = sortField === "available_length"
//         ? a[sortField]
//         : (a[sortField] && a[sortField].toLowerCase ? a[sortField].toLowerCase() : a[sortField]);
//       const fieldB = sortField === "available_length"
//         ? b[sortField]
//         : (b[sortField] && b[sortField].toLowerCase ? b[sortField].toLowerCase() : b[sortField]);

//       if (sortDirection === "asc") {
//         return fieldA < fieldB ? -1 : fieldA > fieldB ? 1 : 0;
//       } else {
//         return fieldA > fieldB ? -1 : fieldA < fieldB ? 1 : 0;
//       }
//     });

//     return result;
//   }, [products, sortField, sortDirection, minLength, maxLength, searchBrand, searchProduct, showLowStockOnly]); // ✅ Added showLowStockOnly dependency

//   // ===== INVENTORY PRODUCT FUNCTIONS =====
//   const handleEditInventoryProduct = async (product) => {
//     if (
//       !product.product_name ||
//       !product.brand_name ||
//       !product.available_length ||
//       !product.price_per_meter
//     ) {
//       alert("Please fill in all required fields");
//       return;
//     }

//     if (product.available_length <= 0 || product.price_per_meter <= 0) {
//       alert("Length and price must be positive numbers");
//       return;
//     }

//     setLoading(true);
//     try {
//       const { data, error } = await dbOperations.updateProduct(product.id, {
//         product_name: product.product_name,
//         brand_name: product.brand_name,
//         available_length: parseFloat(product.available_length),
//         price_per_meter: parseFloat(product.price_per_meter),
//         status: product.status
//       });

//       if (error) {
//         throw new Error(error.message || 'Failed to update product');
//       }

//       setEditingInventoryProduct(null);
//       onRefresh();
//       alert('Product updated successfully!');
//     } catch (error) {
//       console.error("Error updating product:", error);
//       alert(`Failed to update product: ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDeleteInventoryProduct = async (productId) => {
//     if (!window.confirm("Are you sure you want to delete this product?")) return;

//     setLoading(true);
//     try {
//       const { error } = await dbOperations.deleteProduct(productId);
//       if (error) {
//         throw new Error(error.message || 'Failed to delete product');
//       }

//       onRefresh();
//       alert('Product deleted successfully!');
//     } catch (error) {
//       console.error("Error deleting product:", error);
//       alert(`Failed to delete product: ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ===== SALES RECORDS FUNCTIONS =====
//   const handleEditSalesRecord = async (sale) => {
//     const customer = sale.customer;
//     const requested = sale.requested;
//     const sold = sale.sold;
//     const pricePerMeter = sale.price_meter;
//     const subtotal = sale.subtotal;
//     const totalAmount = sale.total_amount;
//     const date = sale.date;

//     if (
//       !customer ||
//       !requested ||
//       !sold ||
//       !pricePerMeter ||
//       !subtotal ||
//       !totalAmount ||
//       !date
//     ) {
//       alert("Please fill in all required fields");
//       return;
//     }

//     if (
//       parseFloat(requested) <= 0 ||
//       parseFloat(sold) <= 0 ||
//       parseFloat(pricePerMeter) <= 0 ||
//       parseFloat(subtotal) <= 0 ||
//       parseFloat(totalAmount) <= 0
//     ) {
//       alert("All numeric values must be positive numbers");
//       return;
//     }

//     setLoading(true);
//     try {
//       const { data, error } = await dbOperations.updateSalesRecord(sale.id, {
//         customer: customer,
//         customer_details: sale.customer_details,
//         product_brand: sale.product_brand,
//         product_name: sale.product_name,
//         requested: parseFloat(requested),
//         sold: parseFloat(sold),
//         price_meter: parseFloat(pricePerMeter),
//         subtotal: parseFloat(subtotal),
//         total_amount: parseFloat(totalAmount),
//         remarks: sale.remarks,
//         date: date
//       });

//       if (error) {
//         throw new Error(error.message || 'Failed to update sale');
//       }

//       setEditingSalesRecord(null);
//       loadSalesData();
//       alert('Sale record updated successfully!');
//     } catch (error) {
//       console.error("Error updating sale:", error);
//       alert(`Failed to update sale: ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDeleteSalesRecord = async (saleId) => {
//     if (!window.confirm("Are you sure you want to delete this sale record?")) return;

//     setLoading(true);
//     try {
//       const { error } = await dbOperations.deleteSalesRecord(saleId);
//       if (error) {
//         throw new Error(error.message || 'Failed to delete sale');
//       }

//       loadSalesData();
//       onRefresh();
//       alert('Sale record deleted successfully!');
//     } catch (error) {
//       console.error("Error deleting sale:", error);
//       alert(`Failed to delete sale: ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ✅ FIXED: handleSale function to use 'id' instead of 'sale_id'
//   const handleSale = (product) => {
//     const saleId = `SALE-${Date.now()}`;
//     setSelectedProduct(product);
//     setShowSaleForm(true);
//     setSaleData({
//       id: saleId,                      // ✅ CHANGED: 'sale_id' → 'id'
//       customer: "",
//       customer_details: "",
//       product_brand: product.brand_name,
//       product_name: product.product_name,
//       requested: "",
//       sold: "",
//       price_meter: product.price_per_meter,
//       subtotal: "",
//       total_amount: "",
//       date: new Date().toISOString().split('T')[0],
//       remarks: "",
//     });
//   };

//   // Function to calculate subtotal and total amount automatically
//   const calculateAmounts = (soldLength, pricePerMeter) => {
//     const lengthNum = parseFloat(soldLength || 0);
//     const priceNum = parseFloat(pricePerMeter || 0);
//     const subtotal = lengthNum * priceNum;
//     return {
//       subtotal: subtotal,
//       total_amount: subtotal
//     };
//   };

//   // ✅ FIXED: processSale function to use 'id' instead of 'sale_id'
//   const processSale = async () => {
//     const {
//       customer,
//       product_brand,
//       product_name,
//       requested,
//       sold,
//       price_meter,
//       subtotal,
//       total_amount,
//       date
//     } = saleData;

//     if (!customer || !product_brand || !product_name || !requested ||
//       !sold || !price_meter || !subtotal || !total_amount || !date) {
//       alert("Please fill in all required fields: Customer Name, Product Brand, Product Name, Requested Length, Sold Length, Price per Meter, Subtotal, Total Amount, and Date");
//       return;
//     }

//     if (requested <= 0 || sold <= 0 || price_meter <= 0 || subtotal <= 0 || total_amount <= 0) {
//       alert("All numeric values must be positive numbers");
//       return;
//     }

//     if (parseFloat(sold) > selectedProduct.available_length) {
//       alert(`Sold length cannot exceed available stock (${selectedProduct.available_length}m)`);
//       return;
//     }

//     setLoading(true);
//     try {
//       // ✅ FIXED: Pass 'id' instead of 'sale_id'
//       const result = await dbOperations.createSaleFromInventory(selectedProduct.id, {
//         id: saleData.id,                         // ✅ CHANGED: 'sale_id' → 'id'
//         customer: saleData.customer,
//         customer_details: saleData.customer_details,
//         product_brand: saleData.product_brand,
//         product_name: saleData.product_name,
//         requested: parseFloat(saleData.requested),
//         sold: parseFloat(saleData.sold),
//         price_meter: parseFloat(saleData.price_meter),
//         subtotal: parseFloat(saleData.subtotal),
//         total_amount: parseFloat(saleData.total_amount),
//         date: saleData.date,
//         remarks: saleData.remarks
//       });

//       if (!result.success) {
//         throw new Error(result.error || 'Failed to process sale');
//       }

//       onRefresh();
//       loadSalesData();
//       setShowSaleForm(false);
//       setSelectedProduct(null);
//       alert(`Sale completed successfully! Sale ID: ${result.data.saleId || saleData.id}`);
//     } catch (error) {
//       console.error("Error processing sale:", error);
//       alert(`Failed to process sale: ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       minimumFractionDigits: 0,
//     }).format(amount);
//   };

//   const formatDate = (dateString) => {
//     return new Date(dateString).toLocaleDateString("en-GB");
//   };

//   // ✅ UPDATED: Added showLowStockOnly to clear filters function
//   const clearFilters = () => {
//     setMinLength("");
//     setMaxLength("");
//     setSearchBrand("");
//     setSearchProduct("");
//     setSortField("brand_name");
//     setSortDirection("asc");
//     setShowBrandDropdown(false);
//     setShowProductDropdown(false);
//     setShowLowStockOnly(false); // ✅ NEW: Reset low stock filter
//   };

//   return (
//     <div className="bg-white rounded-2xl shadow-lg border border-gray-100 mx-auto my-8">
//       <div className="p-4 sm:p-6 border-b border-gray-200">
//         <div className="flex items-center space-x-3">
//           <div className="w-4 h-4 rounded-full flex-shrink-0 bg-[#8B7CF8]"></div>
//           <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
//             Sales & Inventory Management
//           </h2>
//         </div>
//       </div>

//       <div className="p-4 sm:p-6">
//         {/* Enhanced Search and Filtering Controls */}
//         <div className="mb-6 p-3 sm:p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200 overflow-hidden">
//           <div className="flex items-center space-x-2 mb-4">
//             <Filter className="h-4 w-4 sm:h-5 sm:w-5 text-[#8B7CF8] flex-shrink-0" />
//             <h3 className="text-xs sm:text-sm font-semibold text-gray-800">Search & Filter</h3>
//           </div>

//           <div className="space-y-3 sm:space-y-4">
//             {/* ✅ NEW: Low Stock Filter Button */}
//             <div className="flex items-center justify-between">
//               <button
//                 onClick={() => setShowLowStockOnly(!showLowStockOnly)}
//                 className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg border transition-all duration-200 text-xs sm:text-sm font-medium ${showLowStockOnly
//                     ? 'bg-yellow-100 border-yellow-300 text-yellow-800 shadow-sm'
//                     : 'bg-white border-gray-300 text-gray-700 hover:bg-yellow-50 hover:border-yellow-200'
//                   }`}
//               >
//                 <AlertTriangle className={`h-4 w-4 ${showLowStockOnly ? 'text-yellow-600' : 'text-gray-500'}`} />
//                 <span>
//                   {showLowStockOnly ? 'Showing Low Stock Only' : 'Show Low Stock Only'}
//                 </span>
//               </button>

//               {showLowStockOnly && (
//                 <div className="text-xs sm:text-sm text-yellow-700 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-200">
//                   Low stock filter active
//                 </div>
//               )}
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
//               {/* Brand Filter with Accordion */}
//               <div className="space-y-1 sm:space-y-2 min-w-0">
//                 <label className="text-xs sm:text-sm font-medium text-gray-700 block">Search Brand</label>
//                 <div className="relative">
//                   <div className="flex">
//                     <input
//                       type="text"
//                       placeholder="Search by brand name..."
//                       value={searchBrand}
//                       onChange={(e) => setSearchBrand(e.target.value)}
//                       className="w-full min-w-0 px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] focus:border-transparent text-xs sm:text-sm"
//                     />
//                     <button
//                       onClick={() => setShowBrandDropdown(!showBrandDropdown)}
//                       className="px-2 sm:px-3 py-1.5 sm:py-2 border border-l-0 border-gray-300 rounded-r-lg bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#8B7CF8]"
//                     >
//                       <ChevronDown className={`h-3 w-3 sm:h-4 sm:w-4 transition-transform ${showBrandDropdown ? 'rotate-180' : ''}`} />
//                     </button>
//                   </div>
//                   {showBrandDropdown && (
//                     <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-40 overflow-y-auto">
//                       <div
//                         className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-xs sm:text-sm border-b border-gray-200"
//                         onClick={() => {
//                           setSearchBrand("");
//                           setShowBrandDropdown(false);
//                         }}
//                       >
//                         <span className="text-gray-500 italic">Clear selection</span>
//                       </div>
//                       {uniqueBrands.map((brand, index) => (
//                         <div
//                           key={index}
//                           className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-xs sm:text-sm"
//                           onClick={() => {
//                             setSearchBrand(brand);
//                             setShowBrandDropdown(false);
//                           }}
//                         >
//                           {brand}
//                         </div>
//                       ))}
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Product Filter with Accordion */}
//               <div className="space-y-1 sm:space-y-2 min-w-0">
//                 <label className="text-xs sm:text-sm font-medium text-gray-700 block">Search Product</label>
//                 <div className="relative">
//                   <div className="flex">
//                     <input
//                       type="text"
//                       placeholder="Search by product name..."
//                       value={searchProduct}
//                       onChange={(e) => setSearchProduct(e.target.value)}
//                       className="w-full min-w-0 px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] focus:border-transparent text-xs sm:text-sm"
//                     />
//                     <button
//                       onClick={() => setShowProductDropdown(!showProductDropdown)}
//                       className="px-2 sm:px-3 py-1.5 sm:py-2 border border-l-0 border-gray-300 rounded-r-lg bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#8B7CF8]"
//                     >
//                       <ChevronDown className={`h-3 w-3 sm:h-4 sm:w-4 transition-transform ${showProductDropdown ? 'rotate-180' : ''}`} />
//                     </button>
//                   </div>
//                   {showProductDropdown && (
//                     <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-40 overflow-y-auto">
//                       <div
//                         className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-xs sm:text-sm border-b border-gray-200"
//                         onClick={() => {
//                           setSearchProduct("");
//                           setShowProductDropdown(false);
//                         }}
//                       >
//                         <span className="text-gray-500 italic">Clear selection</span>
//                       </div>
//                       {uniqueProducts.map((product, index) => (
//                         <div
//                           key={index}
//                           className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-xs sm:text-sm"
//                           onClick={() => {
//                             setSearchProduct(product);
//                             setShowProductDropdown(false);
//                           }}
//                         >
//                           {product}
//                         </div>
//                       ))}
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Length Range Filter */}
//               <div className="space-y-1 sm:space-y-2 min-w-0 sm:col-span-2 xl:col-span-1">
//                 <label className="text-xs sm:text-sm font-medium text-gray-700 block">Length Range (m)</label>
//                 <div className="flex items-center space-x-1 sm:space-x-2">
//                   <input
//                     type="number"
//                     step="0.01"
//                     placeholder="Min"
//                     value={minLength}
//                     onChange={(e) => setMinLength(e.target.value)}
//                     className="flex-1 min-w-0 px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] focus:border-transparent text-xs sm:text-sm"
//                   />
//                   <span className="text-xs sm:text-sm text-gray-500 flex-shrink-0">to</span>
//                   <input
//                     type="number"
//                     step="0.01"
//                     placeholder="Max"
//                     value={maxLength}
//                     onChange={(e) => setMaxLength(e.target.value)}
//                     className="flex-1 min-w-0 px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] focus:border-transparent text-xs sm:text-sm"
//                   />
//                 </div>
//               </div>
//             </div>

//             <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 pt-2 border-t border-gray-200">
//               <div className="text-xs sm:text-sm text-gray-600">
//                 <span className="font-medium">{sortedAndFilteredProducts.length}</span> of{" "}
//                 <span className="font-medium">{products.length}</span> products shown
//                 {showLowStockOnly && (
//                   <span className="ml-2 text-yellow-600 font-medium">(Low Stock Only)</span>
//                 )}
//               </div>
//               {(minLength !== "" ||
//                 maxLength !== "" ||
//                 searchBrand !== "" ||
//                 searchProduct !== "" ||
//                 sortField !== "brand_name" ||
//                 sortDirection !== "asc" ||
//                 showLowStockOnly) && ( // ✅ Added showLowStockOnly condition
//                   <button
//                     onClick={clearFilters}
//                     className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors border border-gray-300 self-start sm:self-auto"
//                   >
//                     Clear all filters
//                   </button>
//                 )}
//             </div>
//           </div>
//         </div>

//         {/* ✅ FIXED: Sale Form - Changed 'sale_id' to 'id' */}
//         {showSaleForm && selectedProduct && (
//           <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
//             <h3 className="text-base sm:text-lg font-medium mb-4">
//               Process Sale - {selectedProduct.brand_name} {selectedProduct.product_name}
//             </h3>
//             <div className="space-y-4">
//               {/* Row 1: Customer Information */}
//               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
//                 <div className="space-y-1">
//                   <label className="text-sm font-medium text-gray-700">Sale ID *</label>
//                   <input
//                     type="text"
//                     value={saleData.id}                 /* ✅ CHANGED: sale_id → id */
//                     onChange={(e) => setSaleData({ ...saleData, id: e.target.value })}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm bg-gray-100"
//                     required
//                     readOnly
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-sm font-medium text-gray-700">Customer Name *</label>
//                   <input
//                     type="text"
//                     placeholder="Enter customer name"
//                     value={saleData.customer}
//                     onChange={(e) => setSaleData({ ...saleData, customer: e.target.value })}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
//                     required
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-sm font-medium text-gray-700">Customer Details</label>
//                   <input
//                     type="text"
//                     placeholder="Phone/Address/Email"
//                     value={saleData.customer_details}
//                     onChange={(e) => setSaleData({ ...saleData, customer_details: e.target.value })}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
//                   />
//                 </div>
//               </div>

//               {/* Row 2: Product Information */}
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
//                 <div className="space-y-1">
//                   <label className="text-sm font-medium text-gray-700">Product Brand *</label>
//                   <input
//                     type="text"
//                     value={saleData.product_brand}
//                     onChange={(e) => setSaleData({ ...saleData, product_brand: e.target.value })}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
//                     required
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-sm font-medium text-gray-700">Product Name *</label>
//                   <input
//                     type="text"
//                     value={saleData.product_name}
//                     onChange={(e) => setSaleData({ ...saleData, product_name: e.target.value })}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
//                     required
//                   />
//                 </div>
//               </div>

//               {/* Row 3: Length and Price Information */}
//               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
//                 <div className="space-y-1">
//                   <label className="text-sm font-medium text-gray-700">Requested Length (m) *</label>
//                   <input
//                     type="number"
//                     step="0.01"
//                     placeholder="0.00"
//                     value={saleData.requested}
//                     onChange={(e) => {
//                       const newRequestedLength = e.target.value;
//                       const amounts = calculateAmounts(saleData.sold || newRequestedLength, saleData.price_meter);
//                       setSaleData({
//                         ...saleData,
//                         requested: newRequestedLength,
//                         sold: saleData.sold || newRequestedLength,
//                         subtotal: amounts.subtotal,
//                         total_amount: amounts.total_amount
//                       });
//                     }}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
//                     required
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-sm font-medium text-gray-700">Sold Length (m) *</label>
//                   <input
//                     type="number"
//                     step="0.01"
//                     placeholder="0.00"
//                     value={saleData.sold}
//                     onChange={(e) => {
//                       const newSoldLength = e.target.value;
//                       const amounts = calculateAmounts(newSoldLength, saleData.price_meter);
//                       setSaleData({
//                         ...saleData,
//                         sold: newSoldLength,
//                         subtotal: amounts.subtotal,
//                         total_amount: amounts.total_amount
//                       });
//                     }}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
//                     required
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-sm font-medium text-gray-700">Price per Meter (₹) *</label>
//                   <input
//                     type="number"
//                     step="0.01"
//                     placeholder="0.00"
//                     value={saleData.price_meter}
//                     onChange={(e) => {
//                       const newPrice = e.target.value;
//                       const amounts = calculateAmounts(saleData.sold, newPrice);
//                       setSaleData({
//                         ...saleData,
//                         price_meter: newPrice,
//                         subtotal: amounts.subtotal,
//                         total_amount: amounts.total_amount
//                       });
//                     }}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
//                     required
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-sm font-medium text-gray-700">Sale Date *</label>
//                   <input
//                     type="date"
//                     value={saleData.date}
//                     onChange={(e) => setSaleData({ ...saleData, date: e.target.value })}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
//                     required
//                   />
//                 </div>
//               </div>

//               {/* Row 4: Amount Information */}
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
//                 <div className="space-y-1">
//                   <label className="text-sm font-medium text-gray-700">Subtotal (₹) *</label>
//                   <input
//                     type="number"
//                     step="0.01"
//                     placeholder="0.00"
//                     value={saleData.subtotal}
//                     onChange={(e) => setSaleData({ ...saleData, subtotal: e.target.value })}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm bg-blue-50"
//                     required
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <label className="text-sm font-medium text-gray-700">Total Amount (₹) *</label>
//                   <input
//                     type="number"
//                     step="0.01"
//                     placeholder="0.00"
//                     value={saleData.total_amount}
//                     onChange={(e) => setSaleData({ ...saleData, total_amount: e.target.value })}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm bg-green-50"
//                     required
//                   />
//                 </div>
//               </div>

//               {/* Row 5: Remarks */}
//               <div className="space-y-1">
//                 <label className="text-sm font-medium text-gray-700">Remarks</label>
//                 <textarea
//                   placeholder="Additional notes or comments (optional)"
//                   value={saleData.remarks}
//                   onChange={(e) => setSaleData({ ...saleData, remarks: e.target.value })}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
//                   rows="2"
//                 />
//               </div>

//               {/* Info Section */}
//               <div className="text-xs sm:text-sm text-gray-600 bg-blue-50 p-3 rounded border-l-4 border-blue-400">
//                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
//                   <span><strong>Available Stock:</strong> {selectedProduct.available_length}m</span>
//                   <span><strong>Suggested Price:</strong> {formatCurrency(selectedProduct.price_per_meter)}/m</span>
//                   <span><strong>Max Sellable:</strong> {selectedProduct.available_length}m</span>
//                 </div>
//               </div>

//               {/* Action Buttons */}
//               <div className="flex space-x-3 pt-2">
//                 <button
//                   onClick={processSale}
//                   disabled={loading}
//                   className="flex items-center justify-center bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm px-6 py-2.5 font-medium"
//                 >
//                   {loading ? "Processing..." : "Process Sale"}
//                 </button>
//                 <button
//                   onClick={() => setShowSaleForm(false)}
//                   className="flex items-center justify-center bg-gray-500 text-white rounded-lg hover:bg-gray-600 text-sm px-6 py-2.5 font-medium"
//                 >
//                   Cancel
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Inventory Table */}
//         <div className="overflow-x-auto border border-gray-300 rounded-lg mb-8">
//           <table className="w-full min-w-[900px] border-collapse">
//             <thead>
//               <tr className="bg-[#8B7CF8]">
//                 <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 rounded-tl-lg whitespace-nowrap">
//                   Brand Name
//                 </th>
//                 <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                   Product Name
//                 </th>
//                 <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                   Available Length
//                 </th>
//                 <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                   Price per Meter
//                 </th>
//                 <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                   Status
//                 </th>
//                 <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                   Last Updated
//                 </th>
//                 <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white rounded-tr-lg whitespace-nowrap">
//                   Actions
//                 </th>
//               </tr>
//             </thead>
//             <tbody>
//               {sortedAndFilteredProducts.length > 0 ? (
//                 sortedAndFilteredProducts.map((product, index) => (
//                   <tr
//                     key={product.id}
//                     className={`hover:bg-gray-50 border-b border-gray-200 ${index % 2 === 0 ? "bg-white" : "bg-gray-50/50"
//                       }`}
//                   >
//                     {editingInventoryProduct && editingInventoryProduct.id === product.id ? (
//                       <>
//                         <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                           <input
//                             type="text"
//                             value={editingInventoryProduct.brand_name}
//                             onChange={(e) =>
//                               setEditingInventoryProduct({ ...editingInventoryProduct, brand_name: e.target.value })
//                             }
//                             className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                           />
//                         </td>
//                         <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                           <input
//                             type="text"
//                             value={editingInventoryProduct.product_name}
//                             onChange={(e) =>
//                               setEditingInventoryProduct({ ...editingInventoryProduct, product_name: e.target.value })
//                             }
//                             className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                           />
//                         </td>
//                         <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                           <input
//                             type="number"
//                             step="0.01"
//                             value={editingInventoryProduct.available_length}
//                             onChange={(e) =>
//                               setEditingInventoryProduct({
//                                 ...editingInventoryProduct,
//                                 available_length: e.target.value,
//                               })
//                             }
//                             className="w-full min-w-[70px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                           />
//                         </td>
//                         <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                           <input
//                             type="number"
//                             step="0.01"
//                             value={editingInventoryProduct.price_per_meter}
//                             onChange={(e) =>
//                               setEditingInventoryProduct({
//                                 ...editingInventoryProduct,
//                                 price_per_meter: e.target.value,
//                               })
//                             }
//                             className="w-full min-w-[70px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                           />
//                         </td>
//                         <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                           <select
//                             value={editingInventoryProduct.status}
//                             onChange={(e) =>
//                               setEditingInventoryProduct({ ...editingInventoryProduct, status: e.target.value })
//                             }
//                             className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                           >
//                             <option value="Available">Available</option>
//                             <option value="Low Stock">Low Stock</option>
//                             <option value="Out of Stock">Out of Stock</option>
//                           </select>
//                         </td>
//                         <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
//                           {formatDate(product.last_updated)}
//                         </td>
//                         <td className="px-2 md:px-4 py-2 md:py-3">
//                           <div className="flex space-x-1">
//                             <button
//                               onClick={() => handleEditInventoryProduct(editingInventoryProduct)}
//                               disabled={loading}
//                               className="flex items-center justify-center bg-green-600 text-white rounded text-xs hover:bg-green-700 disabled:opacity-50 w-[60px] h-8"
//                             >
//                               <Save className="h-3 w-3" />
//                               <span className="hidden sm:inline ml-1">
//                                 {loading ? "Saving..." : "Save"}
//                               </span>
//                             </button>
//                             <button
//                               onClick={() => setEditingInventoryProduct(null)}
//                               className="flex items-center justify-center bg-gray-500 text-white rounded text-xs hover:bg-gray-600 w-[60px] h-8"
//                             >
//                               <X className="h-3 w-3" />
//                               <span className="hidden sm:inline ml-1">Cancel</span>
//                             </button>
//                           </div>
//                         </td>
//                       </>
//                     ) : (
//                       <>
//                         <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
//                           {product.brand_name}
//                         </td>
//                         <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
//                           {product.product_name}
//                         </td>
//                         <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
//                           {product.available_length}m
//                         </td>
//                         <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
//                           {formatCurrency(product.price_per_meter)}
//                         </td>
//                         <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                           <span
//                             className={`inline-flex px-1 md:px-2 py-1 text-xs font-medium rounded-full ${product.status === "Available"
//                               ? "bg-green-100 text-green-800"
//                               : product.status === "Low Stock"
//                                 ? "bg-yellow-100 text-yellow-800"
//                                 : "bg-red-100 text-red-800"
//                               }`}
//                           >
//                             {product.status}
//                           </span>
//                         </td>
//                         <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
//                           {formatDate(product.last_updated)}
//                         </td>
//                         <td className="px-2 md:px-4 py-2 md:py-3">
//                           <div className="flex space-x-1">
//                             <button
//                               onClick={() => handleSale(product)}
//                               disabled={product.available_length === 0}
//                               className="flex items-center justify-center bg-[#8B7CF8] text-white rounded text-xs hover:opacity-90 disabled:opacity-50 w-[60px] h-8"
//                             >
//                               <ShoppingCart className="h-3 w-3" />
//                               <span className="hidden sm:inline ml-1">Sell</span>
//                             </button>
//                             <button
//                               onClick={() => setEditingInventoryProduct({ ...product })}
//                               className="flex items-center justify-center bg-blue-600 text-white rounded text-xs hover:bg-blue-700 w-[60px] h-8"
//                             >
//                               <Edit2 className="h-3 w-3" />
//                               <span className="hidden sm:inline ml-1">Edit</span>
//                             </button>
//                             <button
//                               onClick={() => handleDeleteInventoryProduct(product.id)}
//                               disabled={loading}
//                               className="flex items-center justify-center bg-red-600 text-white rounded text-xs hover:bg-red-700 disabled:opacity-50 w-[60px] h-8"
//                             >
//                               <Trash2 className="h-3 w-3" />
//                               <span className="hidden sm:inline ml-1">Delete</span>
//                             </button>
//                           </div>
//                         </td>
//                       </>
//                     )}
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td
//                     colSpan="7"
//                     className="px-2 md:px-4 py-6 md:py-8 text-center text-gray-500 text-xs md:text-sm"
//                   >
//                     {showLowStockOnly
//                       ? "No low stock products found."
//                       : "No products found. Start by adding your first product."
//                     }
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>

//         {/* Sales Records Table */}
//         <div className="mt-8">
//           <div className="mb-4">
//             <div className="flex items-center space-x-3">
//               <div className="w-4 h-4 rounded-full flex-shrink-0 bg-[#8B7CF8]"></div>
//               <h3 className="text-lg font-semibold text-gray-800">Customer Sales Records</h3>
//             </div>
//           </div>
//           <div className="overflow-x-auto border border-gray-300 rounded-lg">
//             <table className="w-full min-w-[1300px] border-collapse">
//               <thead>
//                 <tr className="bg-[#8B7CF8]">
//                   <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 rounded-tl-lg whitespace-nowrap">
//                     Sale ID
//                   </th>
//                   <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                     Customer
//                   </th>
//                   <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                     Customer Details
//                   </th>
//                   <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                     Product Brand
//                   </th>
//                   <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                     Product Name
//                   </th>
//                   <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                     Requested
//                   </th>
//                   <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                     Sold
//                   </th>
//                   <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                     Price/Meter
//                   </th>
//                   <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                     Subtotal
//                   </th>
//                   <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                     Total Amount
//                   </th>
//                   <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                     Date
//                   </th>
//                   <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
//                     Remarks
//                   </th>
//                   <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white rounded-tr-lg whitespace-nowrap">
//                     Actions
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {salesData && salesData.length > 0 ? (
//                   salesData.map((sale, index) => (
//                     <tr
//                       key={sale.id}
//                       className={`hover:bg-gray-50 border-b border-gray-200 ${index % 2 === 0 ? "bg-white" : "bg-gray-50/50"
//                         }`}
//                     >
//                       {editingSalesRecord && editingSalesRecord.id === sale.id ? (
//                         <>
//                           <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm font-medium text-gray-900 border-r border-gray-200">
//                             {sale.id}
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                             <input
//                               type="text"
//                               value={editingSalesRecord.customer}
//                               onChange={(e) =>
//                                 setEditingSalesRecord({ ...editingSalesRecord, customer: e.target.value })
//                               }
//                               className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                             />
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                             <input
//                               type="text"
//                               value={editingSalesRecord.customer_details || ""}
//                               onChange={(e) =>
//                                 setEditingSalesRecord({ ...editingSalesRecord, customer_details: e.target.value })
//                               }
//                               className="w-full min-w-[100px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                             />
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                             <input
//                               type="text"
//                               value={editingSalesRecord.product_brand || ""}
//                               onChange={(e) =>
//                                 setEditingSalesRecord({ ...editingSalesRecord, product_brand: e.target.value })
//                               }
//                               className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                             />
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                             <input
//                               type="text"
//                               value={editingSalesRecord.product_name || ""}
//                               onChange={(e) =>
//                                 setEditingSalesRecord({ ...editingSalesRecord, product_name: e.target.value })
//                               }
//                               className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                             />
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                             <input
//                               type="number"
//                               step="0.01"
//                               value={editingSalesRecord.requested}
//                               onChange={(e) =>
//                                 setEditingSalesRecord({ ...editingSalesRecord, requested: e.target.value })
//                               }
//                               className="w-full min-w-[60px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                             />
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                             <input
//                               type="number"
//                               step="0.01"
//                               value={editingSalesRecord.sold}
//                               onChange={(e) =>
//                                 setEditingSalesRecord({ ...editingSalesRecord, sold: e.target.value })
//                               }
//                               className="w-full min-w-[60px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                             />
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                             <input
//                               type="number"
//                               step="0.01"
//                               value={editingSalesRecord.price_meter}
//                               onChange={(e) =>
//                                 setEditingSalesRecord({ ...editingSalesRecord, price_meter: e.target.value })
//                               }
//                               className="w-full min-w-[60px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                             />
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                             <input
//                               type="number"
//                               step="0.01"
//                               value={editingSalesRecord.subtotal || ""}
//                               onChange={(e) =>
//                                 setEditingSalesRecord({ ...editingSalesRecord, subtotal: e.target.value })
//                               }
//                               className="w-full min-w-[70px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                             />
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                             <input
//                               type="number"
//                               step="0.01"
//                               value={editingSalesRecord.total_amount}
//                               onChange={(e) =>
//                                 setEditingSalesRecord({ ...editingSalesRecord, total_amount: e.target.value })
//                               }
//                               className="w-full min-w-[70px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                             />
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                             <input
//                               type="date"
//                               value={editingSalesRecord.date}
//                               onChange={(e) => setEditingSalesRecord({ ...editingSalesRecord, date: e.target.value })}
//                               className="w-full min-w-[100px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                             />
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
//                             <input
//                               type="text"
//                               value={editingSalesRecord.remarks || ""}
//                               onChange={(e) =>
//                                 setEditingSalesRecord({ ...editingSalesRecord, remarks: e.target.value })
//                               }
//                               className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
//                             />
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3">
//                             <div className="flex space-x-1">
//                               <button
//                                 onClick={() => handleEditSalesRecord(editingSalesRecord)}
//                                 disabled={loading}
//                                 className="flex items-center justify-center bg-green-600 text-white rounded text-xs hover:bg-green-700 disabled:opacity-50 w-[60px] h-8"
//                               >
//                                 <Save className="h-3 w-3" />
//                                 <span className="hidden sm:inline ml-1">
//                                   {loading ? "Saving..." : "Save"}
//                                 </span>
//                               </button>
//                               <button
//                                 onClick={() => setEditingSalesRecord(null)}
//                                 className="flex items-center justify-center bg-gray-500 text-white rounded text-xs hover:bg-gray-600 w-[60px] h-8"
//                               >
//                                 <X className="h-3 w-3" />
//                                 <span className="hidden sm:inline ml-1">Cancel</span>
//                               </button>
//                             </div>
//                           </td>
//                         </>
//                       ) : (
//                         <>
//                           <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm font-medium text-gray-900 border-r border-gray-200">
//                             {sale.id}
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
//                             {sale.customer}
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 border-r border-gray-200">
//                             {sale.customer_details || "-"}
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
//                             {sale.product_brand || "-"}
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
//                             {sale.product_name || "-"}
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
//                             {sale.requested}m
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
//                             {sale.sold}m
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
//                             {formatCurrency(sale.price_meter)}
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-blue-600 border-r border-gray-200">
//                             {formatCurrency(sale.subtotal || 0)}
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm font-medium text-green-600 border-r border-gray-200">
//                             {formatCurrency(sale.total_amount)}
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
//                             {formatDate(sale.date)}
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 border-r border-gray-200">
//                             {sale.remarks || "-"}
//                           </td>
//                           <td className="px-2 md:px-4 py-2 md:py-3">
//                             <div className="flex space-x-1">
//                               <button
//                                 onClick={() => setEditingSalesRecord({ ...sale })}
//                                 className="flex items-center justify-center bg-[#8B7CF8] text-white rounded text-xs hover:opacity-90 w-[60px] h-8"
//                               >
//                                 <Edit2 className="h-3 w-3" />
//                                 <span className="hidden sm:inline ml-1">Edit</span>
//                               </button>
//                               <button
//                                 onClick={() => handleDeleteSalesRecord(sale.id)}
//                                 disabled={loading}
//                                 className="flex items-center justify-center bg-red-600 text-white rounded text-xs hover:bg-red-700 disabled:opacity-50 w-[60px] h-8"
//                               >
//                                 <Trash2 className="h-3 w-3" />
//                                 <span className="hidden sm:inline ml-1">Delete</span>
//                               </button>
//                             </div>
//                           </td>
//                         </>
//                       )}
//                     </tr>
//                   ))
//                 ) : (
//                   <tr>
//                     <td
//                       colSpan="13"
//                       className="px-2 md:px-4 py-6 md:py-8 text-center text-gray-500 text-xs md:text-sm"
//                     >
//                       No sales records found. Sales will appear here after processing transactions.
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

"use client";
import { useState, useMemo, useEffect } from "react";
import { ShoppingCart, Edit2, Trash2, Save, X, ChevronDown, Filter, AlertTriangle } from 'lucide-react';
import { dbOperations } from '@/lib/supabase';

export default function SalesInventory({ data = [], onRefresh = () => { } }) {
  const [showSaleForm, setShowSaleForm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedProducts, setSelectedProducts] = useState([]); // Track multiple selected products
  const [editingInventoryProduct, setEditingInventoryProduct] = useState(null);
  const [editingSalesRecord, setEditingSalesRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sortField, setSortField] = useState("brand_name");
  const [sortDirection, setSortDirection] = useState("asc");
  const [minLength, setMinLength] = useState("");
  const [maxLength, setMaxLength] = useState("");
  const [searchBrand, setSearchBrand] = useState("");
  const [searchProduct, setSearchProduct] = useState("");
  const [showBrandDropdown, setShowBrandDropdown] = useState(false);
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  // Use real data from props (comes from database)
  const products = data || [];
  const [salesData, setSalesData] = useState([]);

  // ✅ FIXED: Updated saleData state to use 'id' instead of 'sale_id'
  const [saleData, setSaleData] = useState({
    id: "",
    customer: "",
    customer_details: "",
    product_brand: "",
    product_name: "",
    requested: "",
    sold: "",
    price_meter: "",
    subtotal: "",
    total_amount: "",
    date: new Date().toISOString().split('T')[0],
    remarks: "",
  });

  // State for multiple product sales - each product has its own sale data
  const [multiProductSaleData, setMultiProductSaleData] = useState({
    customer: "",
    customer_details: "",
    date: new Date().toISOString().split('T')[0],
    remarks: "",
    products: [] // Array of { product, requested, sold, price_meter, subtotal, total_amount }
  });

  // Load sales data on component mount
  useEffect(() => {
    loadSalesData();
  }, []);

  const loadSalesData = async () => {
    try {
      const { data: salesRecords, error } = await dbOperations.getSalesRecords();
      if (error) {
        console.error('Error loading sales records:', error);
      } else {
        setSalesData(salesRecords || []);
      }
    } catch (error) {
      console.error('Error loading sales data:', error);
    }
  };

  const uniqueProducts = [
    ...new Set(products.map((item) => item.product_name).filter(Boolean)),
  ];

  const uniqueBrands = [
    ...new Set(products.map((item) => item.brand_name).filter(Boolean)),
  ];

  // Handle sorting functionality
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // ✅ UPDATED: Added low stock filter using calculated_status or status field
  const sortedAndFilteredProducts = useMemo(() => {
    const safeProducts = products || [];
    let result = [...safeProducts];

    result = result.filter((product) => {
      const brandMatch = searchBrand.trim() === "" ||
        (product.brand_name && product.brand_name.toLowerCase().includes(searchBrand.toLowerCase().trim()));

      const productMatch = searchProduct.trim() === "" ||
        (product.product_name && product.product_name.toLowerCase().includes(searchProduct.toLowerCase().trim()));

      const min = minLength !== "" ? parseFloat(minLength) : 0;
      const max = maxLength !== "" ? parseFloat(maxLength) : Infinity;
      const lengthMatch = product.available_length >= min && product.available_length <= max;

      // ✅ UPDATED: Use calculated_status if available, otherwise fall back to status
      const currentStatus = product.calculated_status || product.status;
      const lowStockMatch = !showLowStockOnly || currentStatus === "Low Stock";

      return brandMatch && productMatch && lengthMatch && lowStockMatch;
    });

    result.sort((a, b) => {
      const fieldA = sortField === "available_length"
        ? a[sortField]
        : (a[sortField] && a[sortField].toLowerCase ? a[sortField].toLowerCase() : a[sortField]);
      const fieldB = sortField === "available_length"
        ? b[sortField]
        : (b[sortField] && b[sortField].toLowerCase ? b[sortField].toLowerCase() : b[sortField]);

      if (sortDirection === "asc") {
        return fieldA < fieldB ? -1 : fieldA > fieldB ? 1 : 0;
      } else {
        return fieldA > fieldB ? -1 : fieldA < fieldB ? 1 : 0;
      }
    });

    return result;
  }, [products, sortField, sortDirection, minLength, maxLength, searchBrand, searchProduct, showLowStockOnly]);

  // ===== INVENTORY PRODUCT FUNCTIONS =====
  // ✅ UPDATED: Remove status from update - it will be calculated automatically
  const handleEditInventoryProduct = async (product) => {
    if (
      !product.product_name ||
      !product.brand_name ||
      !product.available_length ||
      !product.price_per_meter
    ) {
      alert("Please fill in all required fields");
      return;
    }

    if (product.available_length <= 0 || product.price_per_meter <= 0) {
      alert("Length and price must be positive numbers");
      return;
    }

    setLoading(true);
    try {
      // ✅ REMOVED: status field - database will calculate automatically
      const { data, error } = await dbOperations.updateProduct(product.id, {
        product_name: product.product_name,
        brand_name: product.brand_name,
        available_length: parseFloat(product.available_length),
        price_per_meter: parseFloat(product.price_per_meter),
        // status: removed - will be calculated by database trigger
      });

      if (error) {
        throw new Error(error.message || 'Failed to update product');
      }

      setEditingInventoryProduct(null);
      onRefresh();
      alert('Product updated successfully! Status will be automatically calculated.');
    } catch (error) {
      console.error("Error updating product:", error);
      alert(`Failed to update product: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteInventoryProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    setLoading(true);
    try {
      const { error } = await dbOperations.deleteProduct(productId);
      if (error) {
        throw new Error(error.message || 'Failed to delete product');
      }

      onRefresh();
      alert('Product deleted successfully!');
    } catch (error) {
      console.error("Error deleting product:", error);
      alert(`Failed to delete product: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // ===== SALES RECORDS FUNCTIONS =====
  const handleEditSalesRecord = async (sale) => {
    const customer = sale.customer;
    const requested = sale.requested;
    const sold = sale.sold;
    const pricePerMeter = sale.price_meter;
    const subtotal = sale.subtotal;
    const totalAmount = sale.total_amount;
    const date = sale.date;

    if (
      !customer ||
      !requested ||
      !sold ||
      !pricePerMeter ||
      !subtotal ||
      !totalAmount ||
      !date
    ) {
      alert("Please fill in all required fields");
      return;
    }

    if (
      parseFloat(requested) <= 0 ||
      parseFloat(sold) <= 0 ||
      parseFloat(pricePerMeter) <= 0 ||
      parseFloat(subtotal) <= 0 ||
      parseFloat(totalAmount) <= 0
    ) {
      alert("All numeric values must be positive numbers");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await dbOperations.updateSalesRecord(sale.id, {
        customer: customer,
        customer_details: sale.customer_details,
        product_brand: sale.product_brand,
        product_name: sale.product_name,
        requested: parseFloat(requested),
        sold: parseFloat(sold),
        price_meter: parseFloat(pricePerMeter),
        subtotal: parseFloat(subtotal),
        total_amount: parseFloat(totalAmount),
        remarks: sale.remarks,
        date: date
      });

      if (error) {
        throw new Error(error.message || 'Failed to update sale');
      }

      setEditingSalesRecord(null);
      loadSalesData();
      alert('Sale record updated successfully!');
    } catch (error) {
      console.error("Error updating sale:", error);
      alert(`Failed to update sale: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSalesRecord = async (saleId) => {
    if (!window.confirm("Are you sure you want to delete this sale record?")) return;

    setLoading(true);
    try {
      const { error } = await dbOperations.deleteSalesRecord(saleId);
      if (error) {
        throw new Error(error.message || 'Failed to delete sale');
      }

      loadSalesData();
      onRefresh();
      alert('Sale record deleted successfully!');
    } catch (error) {
      console.error("Error deleting sale:", error);
      alert(`Failed to delete sale: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSale = (product) => {
    const saleId = `SALE-${Date.now()}`;
    setSelectedProduct(product);
    setSelectedProducts([]); // Clear multi-selection
    setShowSaleForm(true);
    setSaleData({
      id: saleId,
      customer: "",
      customer_details: "",
      product_brand: product.brand_name,
      product_name: product.product_name,
      requested: "",
      sold: "",
      price_meter: product.price_per_meter,
      subtotal: "",
      total_amount: "",
      date: new Date().toISOString().split('T')[0],
      remarks: "",
    });
  };

  // Handle checkbox selection for multiple products
  const handleProductSelect = (product, isSelected) => {
    if (isSelected) {
      setSelectedProducts([...selectedProducts, product]);
    } else {
      setSelectedProducts(selectedProducts.filter(p => p.id !== product.id));
    }
  };

  // Handle "Select All" checkbox
  const handleSelectAll = (isSelected) => {
    if (isSelected) {
      setSelectedProducts([...sortedAndFilteredProducts]);
    } else {
      setSelectedProducts([]);
    }
  };

  // Handle "Sell Selected" button
  const handleSellSelected = () => {
    if (selectedProducts.length === 0) {
      alert("Please select at least one product to sell");
      return;
    }

    // Initialize sale data for each selected product
    const productsSaleData = selectedProducts.map(product => ({
      product: product,
      requested: "",
      sold: "",
      price_meter: product.price_per_meter,
      subtotal: "",
      total_amount: ""
    }));

    setMultiProductSaleData({
      customer: "",
      customer_details: "",
      date: new Date().toISOString().split('T')[0],
      remarks: "",
      products: productsSaleData
    });

    setSelectedProduct(null); // Clear single product selection
    setShowSaleForm(true);
  };

  // Function to calculate subtotal and total amount automatically
  const calculateAmounts = (soldLength, pricePerMeter) => {
    const lengthNum = parseFloat(soldLength || 0);
    const priceNum = parseFloat(pricePerMeter || 0);
    const subtotal = lengthNum * priceNum;
    return {
      subtotal: subtotal,
      total_amount: subtotal
    };
  };

  const processSale = async () => {
    // Handle multiple products sale
    if (selectedProducts.length > 0 && multiProductSaleData.products.length > 0) {
      return await processMultipleSales();
    }

    // Handle single product sale (existing logic)
    const {
      customer,
      product_brand,
      product_name,
      requested,
      sold,
      price_meter,
      subtotal,
      total_amount,
      date
    } = saleData;

    if (!customer || !product_brand || !product_name || !requested ||
      !sold || !price_meter || !subtotal || !total_amount || !date) {
      alert("Please fill in all required fields: Customer Name, Product Brand, Product Name, Requested Length, Sold Length, Price per Meter, Subtotal, Total Amount, and Date");
      return;
    }

    if (requested <= 0 || sold <= 0 || price_meter <= 0 || subtotal <= 0 || total_amount <= 0) {
      alert("All numeric values must be positive numbers");
      return;
    }

    if (parseFloat(sold) > selectedProduct.available_length) {
      alert(`Sold length cannot exceed available stock (${selectedProduct.available_length}m)`);
      return;
    }

    setLoading(true);
    try {
      const result = await dbOperations.createSaleFromInventory(selectedProduct.id, {
        id: saleData.id,
        customer: saleData.customer,
        customer_details: saleData.customer_details,
        product_brand: saleData.product_brand,
        product_name: saleData.product_name,
        requested: parseFloat(saleData.requested),
        sold: parseFloat(saleData.sold),
        price_meter: parseFloat(saleData.price_meter),
        subtotal: parseFloat(saleData.subtotal),
        total_amount: parseFloat(saleData.total_amount),
        date: saleData.date,
        remarks: saleData.remarks
      });

      if (!result.success) {
        throw new Error(result.error || 'Failed to process sale');
      }

      onRefresh();
      loadSalesData();
      setShowSaleForm(false);
      setSelectedProduct(null);
      alert(`Sale completed successfully! Sale ID: ${result.data.saleId || saleData.id}\nInventory status will be automatically updated.`);
    } catch (error) {
      console.error("Error processing sale:", error);
      alert(`Failed to process sale: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Process multiple sales - each product creates a separate record
  const processMultipleSales = async () => {
    const { customer, customer_details, date, remarks, products } = multiProductSaleData;

    if (!customer || !date) {
      alert("Please fill in Customer Name and Date");
      return;
    }

    // Validate all products have required fields
    for (let i = 0; i < products.length; i++) {
      const productSale = products[i];
      if (!productSale.requested || !productSale.sold || !productSale.price_meter) {
        alert(`Please fill in all required fields for ${productSale.product.brand_name} ${productSale.product.product_name}`);
        return;
      }

      if (parseFloat(productSale.requested) <= 0 || parseFloat(productSale.sold) <= 0 || parseFloat(productSale.price_meter) <= 0) {
        alert(`All numeric values must be positive for ${productSale.product.brand_name} ${productSale.product.product_name}`);
        return;
      }

      if (parseFloat(productSale.sold) > productSale.product.available_length) {
        alert(`Sold length cannot exceed available stock for ${productSale.product.brand_name} ${productSale.product.product_name} (${productSale.product.available_length}m)`);
        return;
      }
    }

    setLoading(true);
    const results = [];
    const errors = [];

    try {
      // Process each product as a separate sale
      for (let i = 0; i < products.length; i++) {
        const productSale = products[i];
        const saleId = `SALE-${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${i}`;

        try {
          const result = await dbOperations.createSaleFromInventory(productSale.product.id, {
            id: saleId,
            customer: customer,
            customer_details: customer_details || "",
            product_brand: productSale.product.brand_name,
            product_name: productSale.product.product_name,
            requested: parseFloat(productSale.requested),
            sold: parseFloat(productSale.sold),
            price_meter: parseFloat(productSale.price_meter),
            subtotal: parseFloat(productSale.subtotal || productSale.sold * productSale.price_meter),
            total_amount: parseFloat(productSale.total_amount || productSale.sold * productSale.price_meter),
            date: date,
            remarks: remarks || ""
          });

          if (result.success) {
            results.push({ product: productSale.product.product_name, saleId: result.data.saleId || saleId });
          } else {
            errors.push({ product: productSale.product.product_name, error: result.error });
          }
        } catch (error) {
          errors.push({ product: productSale.product.product_name, error: error.message });
        }
      }

      onRefresh();
      loadSalesData();
      setShowSaleForm(false);
      setSelectedProducts([]);
      setMultiProductSaleData({
        customer: "",
        customer_details: "",
        date: new Date().toISOString().split('T')[0],
        remarks: "",
        products: []
      });

      if (errors.length > 0) {
        alert(`Some sales completed successfully, but ${errors.length} failed:\n${errors.map(e => `${e.product}: ${e.error}`).join('\n')}`);
      } else {
        alert(`All ${results.length} sales completed successfully! Each product has been recorded as a separate entry in Customer Sales Records.`);
      }
    } catch (error) {
      console.error("Error processing multiple sales:", error);
      alert(`Failed to process sales: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-GB");
  };

  const clearFilters = () => {
    setMinLength("");
    setMaxLength("");
    setSearchBrand("");
    setSearchProduct("");
    setSortField("brand_name");
    setSortDirection("asc");
    setShowBrandDropdown(false);
    setShowProductDropdown(false);
    setShowLowStockOnly(false);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 mx-auto my-8">
      <div className="p-4 sm:p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-4 h-4 rounded-full flex-shrink-0 bg-[#8B7CF8]"></div>
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
            Sales & Inventory Management
          </h2>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {/* Enhanced Search and Filtering Controls */}
        <div className="mb-6 p-3 sm:p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200 overflow-hidden">
          <div className="flex items-center space-x-2 mb-4">
            <Filter className="h-4 w-4 sm:h-5 sm:w-5 text-[#8B7CF8] flex-shrink-0" />
            <h3 className="text-xs sm:text-sm font-semibold text-gray-800">Search & Filter</h3>
          </div>

          <div className="space-y-3 sm:space-y-4">
            {/* Low Stock Filter Button */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setShowLowStockOnly(!showLowStockOnly)}
                className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg border transition-all duration-200 text-xs sm:text-sm font-medium ${showLowStockOnly
                  ? 'bg-yellow-100 border-yellow-300 text-yellow-800 shadow-sm'
                  : 'bg-white border-gray-300 text-gray-700 hover:bg-yellow-50 hover:border-yellow-200'
                  }`}
              >
                <AlertTriangle className={`h-4 w-4 ${showLowStockOnly ? 'text-yellow-600' : 'text-gray-500'}`} />
                <span>
                  {showLowStockOnly ? 'Showing Low Stock Only' : 'Show Low Stock Only'}
                </span>
              </button>

              {showLowStockOnly && (
                <div className="text-xs sm:text-sm text-yellow-700 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-200">
                  Low stock filter active
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
              {/* Brand Filter with Accordion */}
              <div className="space-y-1 sm:space-y-2 min-w-0">
                <label className="text-xs sm:text-sm font-medium text-gray-700 block">Search Brand</label>
                <div className="relative">
                  <div className="flex">
                    <input
                      type="text"
                      placeholder="Search by brand name..."
                      value={searchBrand}
                      onChange={(e) => setSearchBrand(e.target.value)}
                      className="w-full min-w-0 px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] focus:border-transparent text-xs sm:text-sm"
                    />
                    <button
                      onClick={() => setShowBrandDropdown(!showBrandDropdown)}
                      className="px-2 sm:px-3 py-1.5 sm:py-2 border border-l-0 border-gray-300 rounded-r-lg bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#8B7CF8]"
                    >
                      <ChevronDown className={`h-3 w-3 sm:h-4 sm:w-4 transition-transform ${showBrandDropdown ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                  {showBrandDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                      <div
                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-xs sm:text-sm border-b border-gray-200"
                        onClick={() => {
                          setSearchBrand("");
                          setShowBrandDropdown(false);
                        }}
                      >
                        <span className="text-gray-500 italic">Clear selection</span>
                      </div>
                      {uniqueBrands.map((brand, index) => (
                        <div
                          key={index}
                          className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-xs sm:text-sm"
                          onClick={() => {
                            setSearchBrand(brand);
                            setShowBrandDropdown(false);
                          }}
                        >
                          {brand}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Product Filter with Accordion */}
              <div className="space-y-1 sm:space-y-2 min-w-0">
                <label className="text-xs sm:text-sm font-medium text-gray-700 block">Search Product</label>
                <div className="relative">
                  <div className="flex">
                    <input
                      type="text"
                      placeholder="Search by product name..."
                      value={searchProduct}
                      onChange={(e) => setSearchProduct(e.target.value)}
                      className="w-full min-w-0 px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] focus:border-transparent text-xs sm:text-sm"
                    />
                    <button
                      onClick={() => setShowProductDropdown(!showProductDropdown)}
                      className="px-2 sm:px-3 py-1.5 sm:py-2 border border-l-0 border-gray-300 rounded-r-lg bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#8B7CF8]"
                    >
                      <ChevronDown className={`h-3 w-3 sm:h-4 sm:w-4 transition-transform ${showProductDropdown ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                  {showProductDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                      <div
                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-xs sm:text-sm border-b border-gray-200"
                        onClick={() => {
                          setSearchProduct("");
                          setShowProductDropdown(false);
                        }}
                      >
                        <span className="text-gray-500 italic">Clear selection</span>
                      </div>
                      {uniqueProducts.map((product, index) => (
                        <div
                          key={index}
                          className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-xs sm:text-sm"
                          onClick={() => {
                            setSearchProduct(product);
                            setShowProductDropdown(false);
                          }}
                        >
                          {product}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Length Range Filter */}
              <div className="space-y-1 sm:space-y-2 min-w-0 sm:col-span-2 xl:col-span-1">
                <label className="text-xs sm:text-sm font-medium text-gray-700 block">Length Range (m)</label>
                <div className="flex items-center space-x-1 sm:space-x-2">
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Min"
                    value={minLength}
                    onChange={(e) => setMinLength(e.target.value)}
                    className="flex-1 min-w-0 px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] focus:border-transparent text-xs sm:text-sm"
                  />
                  <span className="text-xs sm:text-sm text-gray-500 flex-shrink-0">to</span>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Max"
                    value={maxLength}
                    onChange={(e) => setMaxLength(e.target.value)}
                    className="flex-1 min-w-0 px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B7CF8] focus:border-transparent text-xs sm:text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 pt-2 border-t border-gray-200">
              <div className="text-xs sm:text-sm text-gray-600">
                <span className="font-medium">{sortedAndFilteredProducts.length}</span> of{" "}
                <span className="font-medium">{products.length}</span> products shown
                {showLowStockOnly && (
                  <span className="ml-2 text-yellow-600 font-medium">(Low Stock Only)</span>
                )}
              </div>
              {(minLength !== "" ||
                maxLength !== "" ||
                searchBrand !== "" ||
                searchProduct !== "" ||
                sortField !== "brand_name" ||
                sortDirection !== "asc" ||
                showLowStockOnly) && (
                  <button
                    onClick={clearFilters}
                    className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors border border-gray-300 self-start sm:self-auto"
                  >
                    Clear all filters
                  </button>
                )}
            </div>
          </div>
        </div>

        {/* Sale Form */}
        {showSaleForm && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h3 className="text-base sm:text-lg font-medium mb-4">
              {selectedProducts.length > 0 && multiProductSaleData.products.length > 0
                ? `Process Sale - ${selectedProducts.length} Product${selectedProducts.length > 1 ? 's' : ''}`
                : selectedProduct
                  ? `Process Sale - ${selectedProduct.brand_name} ${selectedProduct.product_name}`
                  : 'Process Sale'}
            </h3>
            <div className="space-y-4">
              {/* Common Customer Information - shown for both single and multiple */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {selectedProducts.length === 0 && selectedProduct && (
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Sale ID *</label>
                    <input
                      type="text"
                      value={saleData.id}
                      onChange={(e) => setSaleData({ ...saleData, id: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm bg-gray-100"
                      required
                      readOnly
                    />
                  </div>
                )}
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Customer Name *</label>
                  <input
                    type="text"
                    placeholder="Enter customer name"
                    value={selectedProducts.length > 0 ? multiProductSaleData.customer : saleData.customer}
                    onChange={(e) => {
                      if (selectedProducts.length > 0) {
                        setMultiProductSaleData({ ...multiProductSaleData, customer: e.target.value });
                      } else {
                        setSaleData({ ...saleData, customer: e.target.value });
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Customer Details</label>
                  <input
                    type="text"
                    placeholder="Phone/Address/Email"
                    value={selectedProducts.length > 0 ? multiProductSaleData.customer_details : saleData.customer_details}
                    onChange={(e) => {
                      if (selectedProducts.length > 0) {
                        setMultiProductSaleData({ ...multiProductSaleData, customer_details: e.target.value });
                      } else {
                        setSaleData({ ...saleData, customer_details: e.target.value });
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Sale Date *</label>
                  <input
                    type="date"
                    value={selectedProducts.length > 0 ? multiProductSaleData.date : saleData.date}
                    onChange={(e) => {
                      if (selectedProducts.length > 0) {
                        setMultiProductSaleData({ ...multiProductSaleData, date: e.target.value });
                      } else {
                        setSaleData({ ...saleData, date: e.target.value });
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
                    required
                  />
                </div>
              </div>

              {/* Multiple Products Form */}
              {selectedProducts.length > 0 && multiProductSaleData.products.length > 0 ? (
                <>
                  <div className="space-y-4">
                    <div className="text-sm font-medium text-gray-700 mb-2">Products to Sell:</div>
                    {multiProductSaleData.products.map((productSale, index) => (
                      <div key={index} className="p-4 border border-gray-300 rounded-lg bg-white">
                        <div className="mb-3 pb-2 border-b border-gray-200">
                          <h4 className="font-medium text-gray-800">
                            {productSale.product.brand_name} - {productSale.product.product_name}
                          </h4>
                          <div className="text-xs text-gray-500 mt-1">
                            Available: {productSale.product.available_length}m | 
                            Price: {formatCurrency(productSale.product.price_per_meter)}/m
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                          <div className="space-y-1">
                            <label className="text-xs font-medium text-gray-700">Requested (m) *</label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              value={productSale.requested}
                              onChange={(e) => {
                                const updatedProducts = [...multiProductSaleData.products];
                                updatedProducts[index].requested = e.target.value;
                                setMultiProductSaleData({ ...multiProductSaleData, products: updatedProducts });
                              }}
                              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
                              required
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-medium text-gray-700">Sold (m) *</label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              value={productSale.sold}
                              onChange={(e) => {
                                const newSold = e.target.value;
                                const amounts = calculateAmounts(newSold, productSale.price_meter);
                                const updatedProducts = [...multiProductSaleData.products];
                                updatedProducts[index].sold = newSold;
                                updatedProducts[index].subtotal = amounts.subtotal;
                                updatedProducts[index].total_amount = amounts.total_amount;
                                setMultiProductSaleData({ ...multiProductSaleData, products: updatedProducts });
                              }}
                              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
                              required
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-medium text-gray-700">Price/Meter (₹) *</label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              value={productSale.price_meter}
                              onChange={(e) => {
                                const newPrice = e.target.value;
                                const amounts = calculateAmounts(productSale.sold, newPrice);
                                const updatedProducts = [...multiProductSaleData.products];
                                updatedProducts[index].price_meter = newPrice;
                                updatedProducts[index].subtotal = amounts.subtotal;
                                updatedProducts[index].total_amount = amounts.total_amount;
                                setMultiProductSaleData({ ...multiProductSaleData, products: updatedProducts });
                              }}
                              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
                              required
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-medium text-gray-700">Subtotal (₹) *</label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              value={productSale.subtotal || (productSale.sold * productSale.price_meter)}
                              onChange={(e) => {
                                const updatedProducts = [...multiProductSaleData.products];
                                updatedProducts[index].subtotal = e.target.value;
                                updatedProducts[index].total_amount = e.target.value;
                                setMultiProductSaleData({ ...multiProductSaleData, products: updatedProducts });
                              }}
                              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm bg-blue-50"
                              required
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-medium text-gray-700">Total (₹) *</label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              value={productSale.total_amount || (productSale.sold * productSale.price_meter)}
                              onChange={(e) => {
                                const updatedProducts = [...multiProductSaleData.products];
                                updatedProducts[index].total_amount = e.target.value;
                                setMultiProductSaleData({ ...multiProductSaleData, products: updatedProducts });
                              }}
                              className="w-full px-2 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm bg-green-50"
                              required
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Remarks</label>
                    <textarea
                      placeholder="Additional notes or comments (optional)"
                      value={multiProductSaleData.remarks}
                      onChange={(e) => setMultiProductSaleData({ ...multiProductSaleData, remarks: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
                      rows="2"
                    />
                  </div>
                </>
              ) : selectedProduct ? (
                <>
                  {/* Single Product Form */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Product Brand *</label>
                      <input
                        type="text"
                        value={saleData.product_brand}
                        onChange={(e) => setSaleData({ ...saleData, product_brand: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Product Name *</label>
                      <input
                        type="text"
                        value={saleData.product_name}
                        onChange={(e) => setSaleData({ ...saleData, product_name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Requested Length (m) *</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={saleData.requested}
                        onChange={(e) => {
                          const newRequestedLength = e.target.value;
                          const amounts = calculateAmounts(saleData.sold || newRequestedLength, saleData.price_meter);
                          setSaleData({
                            ...saleData,
                            requested: newRequestedLength,
                            subtotal: amounts.subtotal,
                            total_amount: amounts.total_amount
                          });
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Sold Length (m) *</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={saleData.sold}
                        onChange={(e) => {
                          const newSoldLength = e.target.value;
                          const amounts = calculateAmounts(newSoldLength, saleData.price_meter);
                          setSaleData({
                            ...saleData,
                            sold: newSoldLength,
                            subtotal: amounts.subtotal,
                            total_amount: amounts.total_amount
                          });
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Price per Meter (₹) *</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={saleData.price_meter}
                        onChange={(e) => {
                          const newPrice = e.target.value;
                          const amounts = calculateAmounts(saleData.sold, newPrice);
                          setSaleData({
                            ...saleData,
                            price_meter: newPrice,
                            subtotal: amounts.subtotal,
                            total_amount: amounts.total_amount
                          });
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Subtotal (₹) *</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={saleData.subtotal}
                        onChange={(e) => setSaleData({ ...saleData, subtotal: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm bg-blue-50"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Total Amount (₹) *</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={saleData.total_amount}
                        onChange={(e) => setSaleData({ ...saleData, total_amount: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm bg-green-50"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Remarks</label>
                    <textarea
                      placeholder="Additional notes or comments (optional)"
                      value={saleData.remarks}
                      onChange={(e) => setSaleData({ ...saleData, remarks: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ring-[#8B7CF8] text-sm"
                      rows="2"
                    />
                  </div>

                  <div className="text-xs sm:text-sm text-gray-600 bg-blue-50 p-3 rounded border-l-4 border-blue-400">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <span><strong>Available Stock:</strong> {selectedProduct.available_length}m</span>
                      <span><strong>Suggested Price:</strong> {formatCurrency(selectedProduct.price_per_meter)}/m</span>
                      <span><strong>Max Sellable:</strong> {selectedProduct.available_length}m</span>
                    </div>
                  </div>
                </>
              ) : null}

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-2">
                <button
                  onClick={processSale}
                  disabled={loading}
                  className="flex items-center justify-center bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm px-6 py-2.5 font-medium"
                >
                  {loading ? "Processing..." : selectedProducts.length > 0 ? `Process ${selectedProducts.length} Sale${selectedProducts.length > 1 ? 's' : ''}` : "Process Sale"}
                </button>
                <button
                  onClick={() => {
                    setShowSaleForm(false);
                    setSelectedProducts([]);
                    setSelectedProduct(null);
                    setMultiProductSaleData({
                      customer: "",
                      customer_details: "",
                      date: new Date().toISOString().split('T')[0],
                      remarks: "",
                      products: []
                    });
                  }}
                  className="flex items-center justify-center bg-gray-500 text-white rounded-lg hover:bg-gray-600 text-sm px-6 py-2.5 font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Sell Selected Button */}
        {selectedProducts.length > 0 && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
            <span className="text-sm font-medium text-blue-800">
              {selectedProducts.length} product{selectedProducts.length > 1 ? 's' : ''} selected
            </span>
            <button
              onClick={handleSellSelected}
              className="flex items-center space-x-2 bg-[#8B7CF8] text-white px-4 py-2 rounded-lg hover:bg-[#7B6CF8] text-sm font-medium"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Sell Selected ({selectedProducts.length})</span>
            </button>
          </div>
        )}

        {/* Inventory Table */}
        <div className="overflow-x-auto border border-gray-300 rounded-lg mb-8">
          <table className="w-full min-w-[900px] border-collapse">
            <thead>
              <tr className="bg-[#8B7CF8]">
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 rounded-tl-lg whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={selectedProducts.length > 0 && selectedProducts.length === sortedAndFilteredProducts.length}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="w-4 h-4 cursor-pointer"
                  />
                </th>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                  Brand Name
                </th>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                  Product Name
                </th>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                  Available Length
                </th>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                  Price per Meter
                </th>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                  Status
                </th>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                  Last Updated
                </th>
                <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white rounded-tr-lg whitespace-nowrap">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedAndFilteredProducts.length > 0 ? (
                sortedAndFilteredProducts.map((product, index) => (
                  <tr
                    key={product.id}
                    className={`hover:bg-gray-50 border-b border-gray-200 ${index % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                      } ${selectedProducts.some(p => p.id === product.id) ? 'bg-blue-50' : ''}`}
                  >
                    {editingInventoryProduct && editingInventoryProduct.id === product.id ? (
                      <>
                        <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                          <input
                            type="checkbox"
                            checked={selectedProducts.some(p => p.id === product.id)}
                            onChange={(e) => handleProductSelect(product, e.target.checked)}
                            className="w-4 h-4 cursor-pointer"
                            disabled
                          />
                        </td>
                        <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                          <input
                            type="text"
                            value={editingInventoryProduct.brand_name}
                            onChange={(e) =>
                              setEditingInventoryProduct({ ...editingInventoryProduct, brand_name: e.target.value })
                            }
                            className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
                          />
                        </td>
                        <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                          <input
                            type="text"
                            value={editingInventoryProduct.product_name}
                            onChange={(e) =>
                              setEditingInventoryProduct({ ...editingInventoryProduct, product_name: e.target.value })
                            }
                            className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
                          />
                        </td>
                        <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                          <input
                            type="number"
                            step="0.01"
                            value={editingInventoryProduct.available_length}
                            onChange={(e) =>
                              setEditingInventoryProduct({
                                ...editingInventoryProduct,
                                available_length: e.target.value,
                              })
                            }
                            className="w-full min-w-[70px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
                          />
                        </td>
                        <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                          <input
                            type="number"
                            step="0.01"
                            value={editingInventoryProduct.price_per_meter}
                            onChange={(e) =>
                              setEditingInventoryProduct({
                                ...editingInventoryProduct,
                                price_per_meter: e.target.value,
                              })
                            }
                            className="w-full min-w-[70px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
                          />
                        </td>
                        {/* ✅ UPDATED: Status field is now READ-ONLY */}
                        <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                          <div className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-200 rounded text-xs md:text-sm bg-gray-50 text-gray-600">
                            <span
                              className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${(editingInventoryProduct.calculated_status || editingInventoryProduct.status) === "Available"
                                ? "bg-green-100 text-green-800"
                                : (editingInventoryProduct.calculated_status || editingInventoryProduct.status) === "Low Stock"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-red-100 text-red-800"
                                }`}
                            >
                              {editingInventoryProduct.calculated_status || editingInventoryProduct.status}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            Auto-calculated
                          </div>
                        </td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                          {formatDate(product.last_updated)}
                        </td>
                        <td className="px-2 md:px-4 py-2 md:py-3">
                          <div className="flex space-x-1">
                            <button
                              onClick={() => handleEditInventoryProduct(editingInventoryProduct)}
                              disabled={loading}
                              className="flex items-center justify-center bg-green-600 text-white rounded text-xs hover:bg-green-700 disabled:opacity-50 w-[60px] h-8"
                            >
                              <Save className="h-3 w-3" />
                              <span className="hidden sm:inline ml-1">
                                {loading ? "Saving..." : "Save"}
                              </span>
                            </button>
                            <button
                              onClick={() => setEditingInventoryProduct(null)}
                              className="flex items-center justify-center bg-gray-500 text-white rounded text-xs hover:bg-gray-600 w-[60px] h-8"
                            >
                              <X className="h-3 w-3" />
                              <span className="hidden sm:inline ml-1">Cancel</span>
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                          <input
                            type="checkbox"
                            checked={selectedProducts.some(p => p.id === product.id)}
                            onChange={(e) => handleProductSelect(product, e.target.checked)}
                            className="w-4 h-4 cursor-pointer"
                          />
                        </td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                          {product.brand_name}
                        </td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                          {product.product_name}
                        </td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                          {product.available_length}m
                        </td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                          {formatCurrency(product.price_per_meter)}
                        </td>
                        {/* ✅ UPDATED: Display calculated_status or fallback to status */}
                        <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                          <span
                            className={`inline-flex px-1 md:px-2 py-1 text-xs font-medium rounded-full ${(product.calculated_status || product.status) === "Available"
                              ? "bg-green-100 text-green-800"
                              : (product.calculated_status || product.status) === "Low Stock"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                              }`}
                          >
                            {product.calculated_status || product.status}
                          </span>
                        </td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                          {formatDate(product.last_updated)}
                        </td>
                        <td className="px-2 md:px-4 py-2 md:py-3">
                          <div className="flex space-x-1">
                            <button
                              onClick={() => handleSale(product)}
                              disabled={product.available_length === 0}
                              className="flex items-center justify-center bg-[#8B7CF8] text-white rounded text-xs hover:opacity-90 disabled:opacity-50 w-[60px] h-8"
                            >
                              <ShoppingCart className="h-3 w-3" />
                              <span className="hidden sm:inline ml-1">Sell</span>
                            </button>
                            <button
                              onClick={() => setEditingInventoryProduct({ ...product })}
                              className="flex items-center justify-center bg-blue-600 text-white rounded text-xs hover:bg-blue-700 w-[60px] h-8"
                            >
                              <Edit2 className="h-3 w-3" />
                              <span className="hidden sm:inline ml-1">Edit</span>
                            </button>
                            <button
                              onClick={() => handleDeleteInventoryProduct(product.id)}
                              disabled={loading}
                              className="flex items-center justify-center bg-red-600 text-white rounded text-xs hover:bg-red-700 disabled:opacity-50 w-[60px] h-8"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span className="hidden sm:inline ml-1">Delete</span>
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="8"
                    className="px-2 md:px-4 py-6 md:py-8 text-center text-gray-500 text-xs md:text-sm"
                  >
                    {showLowStockOnly
                      ? "No low stock products found."
                      : "No products found. Start by adding your first product."
                    }
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Sales Records Table */}
        <div className="mt-8">
          <div className="mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 rounded-full flex-shrink-0 bg-[#8B7CF8]"></div>
              <h3 className="text-lg font-semibold text-gray-800">Customer Sales Records</h3>
            </div>
          </div>
          <div className="overflow-x-auto border border-gray-300 rounded-lg">
            <table className="w-full min-w-[1300px] border-collapse">
              <thead>
                <tr className="bg-[#8B7CF8]">
                  <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 rounded-tl-lg whitespace-nowrap">
                    Sale ID
                  </th>
                  <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                    Customer
                  </th>
                  <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                    Customer Details
                  </th>
                  <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                    Product Brand
                  </th>
                  <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                    Product Name
                  </th>
                  <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                    Requested
                  </th>
                  <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                    Sold
                  </th>
                  <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                    Price/Meter
                  </th>
                  <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                    Subtotal
                  </th>
                  <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                    Total Amount
                  </th>
                  <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                    Date
                  </th>
                  <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white border-r border-white/20 whitespace-nowrap">
                    Remarks
                  </th>
                  <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs md:text-sm font-medium text-white rounded-tr-lg whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {salesData && salesData.length > 0 ? (
                  salesData.map((sale, index) => (
                    <tr
                      key={sale.id}
                      className={`hover:bg-gray-50 border-b border-gray-200 ${index % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                        }`}
                    >
                      {editingSalesRecord && editingSalesRecord.id === sale.id ? (
                        <>
                          <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm font-medium text-gray-900 border-r border-gray-200">
                            {sale.id}
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                            <input
                              type="text"
                              value={editingSalesRecord.customer}
                              onChange={(e) =>
                                setEditingSalesRecord({ ...editingSalesRecord, customer: e.target.value })
                              }
                              className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
                            />
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                            <input
                              type="text"
                              value={editingSalesRecord.customer_details || ""}
                              onChange={(e) =>
                                setEditingSalesRecord({ ...editingSalesRecord, customer_details: e.target.value })
                              }
                              className="w-full min-w-[100px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
                            />
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                            <input
                              type="text"
                              value={editingSalesRecord.product_brand || ""}
                              onChange={(e) =>
                                setEditingSalesRecord({ ...editingSalesRecord, product_brand: e.target.value })
                              }
                              className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
                            />
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                            <input
                              type="text"
                              value={editingSalesRecord.product_name || ""}
                              onChange={(e) =>
                                setEditingSalesRecord({ ...editingSalesRecord, product_name: e.target.value })
                              }
                              className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
                            />
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                            <input
                              type="number"
                              step="0.01"
                              value={editingSalesRecord.requested}
                              onChange={(e) =>
                                setEditingSalesRecord({ ...editingSalesRecord, requested: e.target.value })
                              }
                              className="w-full min-w-[60px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
                            />
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                            <input
                              type="number"
                              step="0.01"
                              value={editingSalesRecord.sold}
                              onChange={(e) =>
                                setEditingSalesRecord({ ...editingSalesRecord, sold: e.target.value })
                              }
                              className="w-full min-w-[60px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
                            />
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                            <input
                              type="number"
                              step="0.01"
                              value={editingSalesRecord.price_meter}
                              onChange={(e) =>
                                setEditingSalesRecord({ ...editingSalesRecord, price_meter: e.target.value })
                              }
                              className="w-full min-w-[60px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
                            />
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                            <input
                              type="number"
                              step="0.01"
                              value={editingSalesRecord.subtotal || ""}
                              onChange={(e) =>
                                setEditingSalesRecord({ ...editingSalesRecord, subtotal: e.target.value })
                              }
                              className="w-full min-w-[70px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
                            />
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                            <input
                              type="number"
                              step="0.01"
                              value={editingSalesRecord.total_amount}
                              onChange={(e) =>
                                setEditingSalesRecord({ ...editingSalesRecord, total_amount: e.target.value })
                              }
                              className="w-full min-w-[70px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
                            />
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                            <input
                              type="date"
                              value={editingSalesRecord.date}
                              onChange={(e) => setEditingSalesRecord({ ...editingSalesRecord, date: e.target.value })}
                              className="w-full min-w-[100px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
                            />
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 border-r border-gray-200">
                            <input
                              type="text"
                              value={editingSalesRecord.remarks || ""}
                              onChange={(e) =>
                                setEditingSalesRecord({ ...editingSalesRecord, remarks: e.target.value })
                              }
                              className="w-full min-w-[80px] px-1 md:px-2 py-1 border border-gray-300 rounded text-xs md:text-sm focus:outline-none focus:ring-1 ring-blue-500"
                            />
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3">
                            <div className="flex space-x-1">
                              <button
                                onClick={() => handleEditSalesRecord(editingSalesRecord)}
                                disabled={loading}
                                className="flex items-center justify-center bg-green-600 text-white rounded text-xs hover:bg-green-700 disabled:opacity-50 w-[60px] h-8"
                              >
                                <Save className="h-3 w-3" />
                                <span className="hidden sm:inline ml-1">
                                  {loading ? "Saving..." : "Save"}
                                </span>
                              </button>
                              <button
                                onClick={() => setEditingSalesRecord(null)}
                                className="flex items-center justify-center bg-gray-500 text-white rounded text-xs hover:bg-gray-600 w-[60px] h-8"
                              >
                                <X className="h-3 w-3" />
                                <span className="hidden sm:inline ml-1">Cancel</span>
                              </button>
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm font-medium text-gray-900 border-r border-gray-200">
                            {sale.id}
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                            {sale.customer}
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 border-r border-gray-200">
                            {sale.customer_details || "-"}
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                            {sale.product_brand || "-"}
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                            {sale.product_name || "-"}
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                            {sale.requested}m
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                            {sale.sold}m
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                            {formatCurrency(sale.price_meter)}
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-blue-600 border-r border-gray-200">
                            {formatCurrency(sale.subtotal || 0)}
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm font-medium text-green-600 border-r border-gray-200">
                            {formatCurrency(sale.total_amount)}
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-900 border-r border-gray-200">
                            {formatDate(sale.date)}
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3 text-xs md:text-sm text-gray-600 border-r border-gray-200">
                            {sale.remarks || "-"}
                          </td>
                          <td className="px-2 md:px-4 py-2 md:py-3">
                            <div className="flex space-x-1">
                              <button
                                onClick={() => setEditingSalesRecord({ ...sale })}
                                className="flex items-center justify-center bg-[#8B7CF8] text-white rounded text-xs hover:opacity-90 w-[60px] h-8"
                              >
                                <Edit2 className="h-3 w-3" />
                                <span className="hidden sm:inline ml-1">Edit</span>
                              </button>
                              <button
                                onClick={() => handleDeleteSalesRecord(sale.id)}
                                disabled={loading}
                                className="flex items-center justify-center bg-red-600 text-white rounded text-xs hover:bg-red-700 disabled:opacity-50 w-[60px] h-8"
                              >
                                <Trash2 className="h-3 w-3" />
                                <span className="hidden sm:inline ml-1">Delete</span>
                              </button>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="13"
                      className="px-2 md:px-4 py-6 md:py-8 text-center text-gray-500 text-xs md:text-sm"
                    >
                      No sales records found. Sales will appear here after processing transactions.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}