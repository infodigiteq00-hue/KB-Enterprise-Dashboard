export class Calculations {
  // Manufacturing Calculations
  static calculateEfficiency(totalRawMaterial, totalWaste, totalManufactured) {
    if (totalRawMaterial === 0) return 0
    const usedMaterial = totalRawMaterial - totalWaste
    return (usedMaterial / totalRawMaterial) * 100
  }

  static calculateWastePercentage(totalRawMaterial, totalWaste) {
    if (totalRawMaterial === 0) return 0
    return (totalWaste / totalRawMaterial) * 100
  }

  static calculateYield(totalManufactured, totalRawMaterial) {
    if (totalRawMaterial === 0) return 0
    return (totalManufactured / totalRawMaterial) * 100
  }

  // Inventory Calculations
  static calculateInventoryValue(items) {
    return items.reduce((total, item) => {
      return total + (item.available_length * item.price_per_meter)
    }, 0)
  }

  static calculateTurnoverRate(soldAmount, averageInventory, period = 365) {
    if (averageInventory === 0) return 0
    return (soldAmount / averageInventory) * period
  }

  static getReorderLevel(dailyUsage, leadTime, safetyStock = 0) {
    return (dailyUsage * leadTime) + safetyStock
  }

  // Sales Calculations
  static calculateRevenue(sales) {
    return sales.reduce((total, sale) => {
      return total + parseFloat(sale.total_amount)
    }, 0)
  }

  static calculateAverageOrderValue(sales) {
    if (sales.length === 0) return 0
    const totalRevenue = this.calculateRevenue(sales)
    return totalRevenue / sales.length
  }

  static calculateGrowthRate(currentPeriod, previousPeriod) {
    if (previousPeriod === 0) return 0
    return ((currentPeriod - previousPeriod) / previousPeriod) * 100
  }

  // Financial Calculations
  static calculateGrossMargin(revenue, cost) {
    if (revenue === 0) return 0
    return ((revenue - cost) / revenue) * 100
  }

  static calculateROI(gain, cost) {
    if (cost === 0) return 0
    return ((gain - cost) / cost) * 100
  }

  // Production Calculations
  static calculateProductionRate(unitsProduced, timeInHours) {
    if (timeInHours === 0) return 0
    return unitsProduced / timeInHours
  }

  static calculateCapacityUtilization(actualOutput, maxCapacity) {
    if (maxCapacity === 0) return 0
    return (actualOutput / maxCapacity) * 100
  }

  // Quality Calculations
  static calculateDefectRate(defectiveUnits, totalUnits) {
    if (totalUnits === 0) return 0
    return (defectiveUnits / totalUnits) * 100
  }

  static calculateFirstPassYield(goodUnits, totalUnits) {
    if (totalUnits === 0) return 0
    return (goodUnits / totalUnits) * 100
  }

  // Time-based Calculations
  static calculateLeadTime(orderDate, deliveryDate) {
    const order = new Date(orderDate)
    const delivery = new Date(deliveryDate)
    const diffTime = Math.abs(delivery - order)
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) // in days
  }

  static calculateDowntime(totalTime, productiveTime) {
    return totalTime - productiveTime
  }

  static calculateOEE(availability, performance, quality) {
    return (availability * performance * quality) / 10000 // assuming percentages
  }

  // Forecasting
  static simpleMovingAverage(data, periods) {
    if (data.length < periods) return 0
    const sum = data.slice(-periods).reduce((a, b) => a + b, 0)
    return sum / periods
  }

  static exponentialMovingAverage(data, periods, smoothing = 2) {
    if (data.length === 0) return 0
    if (data.length === 1) return data[0]

    const multiplier = smoothing / (periods + 1)
    let ema = data[0]

    for (let i = 1; i < data.length; i++) {
      ema = (data[i] * multiplier) + (ema * (1 - multiplier))
    }

    return ema
  }

  // Statistical Functions
  static mean(data) {
    if (data.length === 0) return 0
    return data.reduce((sum, value) => sum + value, 0) / data.length
  }

  static median(data) {
    if (data.length === 0) return 0
    const sorted = [...data].sort((a, b) => a - b)
    const mid = Math.floor(sorted.length / 2)
    return sorted.length % 2 !== 0
      ? sorted[mid]
      : (sorted[mid - 1] + sorted[mid]) / 2
  }

  static standardDeviation(data) {
    if (data.length === 0) return 0
    const avg = this.mean(data)
    const squareDiffs = data.map(value => Math.pow(value - avg, 2))
    const avgSquareDiff = this.mean(squareDiffs)
    return Math.sqrt(avgSquareDiff)
  }

  // Utility Functions
  static formatCurrency(amount, currency = 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2
    }).format(amount)
  }

  static formatPercentage(value, decimals = 2) {
    return `${value.toFixed(decimals)}%`
  }

  static roundToDecimals(value, decimals = 2) {
    return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals)
  }
}