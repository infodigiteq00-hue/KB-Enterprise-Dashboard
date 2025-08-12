export class Validation {
  // Email validation
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  // Phone validation (Indian format)
  static isValidPhone(phone) {
    const phoneRegex = /^[+]?[91]?[6-9]\d{9}$/
    return phoneRegex.test(phone.replace(/\s+/g, ''))
  }

  // Required field validation
  static isRequired(value) {
    return value !== null && value !== undefined && value.toString().trim() !== ''
  }

  // Number validation
  static isValidNumber(value, min = null, max = null) {
    const num = parseFloat(value)
    if (isNaN(num)) return false
    if (min !== null && num < min) return false
    if (max !== null && num > max) return false
    return true
  }

  // Positive number validation
  static isPositiveNumber(value) {
    return this.isValidNumber(value, 0.01)
  }

  // Date validation
  static isValidDate(dateString) {
    const date = new Date(dateString)
    return date instanceof Date && !isNaN(date)
  }

  // Future date validation
  static isFutureDate(dateString) {
    const date = new Date(dateString)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return date > today
  }

  // Past date validation
  static isPastDate(dateString) {
    const date = new Date(dateString)
    const today = new Date()
    today.setHours(23, 59, 59, 999)
    return date < today
  }

  // String length validation
  static isValidLength(value, minLength = 0, maxLength = Infinity) {
    const str = value.toString()
    return str.length >= minLength && str.length <= maxLength
  }

  // UUID validation
  static isValidUUID(uuid) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    return uuidRegex.test(uuid)
  }

  // Manufacturing record validation
  static validateManufacturingRecord(data) {
    const errors = []

    if (!this.isRequired(data.brand_name)) {
      errors.push('Brand name is required')
    }

    if (!this.isRequired(data.product_name)) {
      errors.push('Product name is required')
    }

    if (!this.isPositiveNumber(data.total_raw_material)) {
      errors.push('Total raw material must be a positive number')
    }

    if (!this.isValidNumber(data.total_waste, 0)) {
      errors.push('Total waste must be a non-negative number')
    }

    if (!this.isPositiveNumber(data.total_manufactured)) {
      errors.push('Total manufactured must be a positive number')
    }

    if (!this.isValidDate(data.date)) {
      errors.push('Valid date is required')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  // Sales record validation
  static validateSalesRecord(data) {
    const errors = []

    if (!this.isRequired(data.sale_id)) {
      errors.push('Sale ID is required')
    }

    if (!this.isRequired(data.customer_name)) {
      errors.push('Customer name is required')
    }

    if (!this.isPositiveNumber(data.requested_length)) {
      errors.push('Requested length must be a positive number')
    }

    if (!this.isPositiveNumber(data.sold_length)) {
      errors.push('Sold length must be a positive number')
    }

    if (!this.isPositiveNumber(data.price_per_meter)) {
      errors.push('Price per meter must be a positive number')
    }

    if (!this.isPositiveNumber(data.total_amount)) {
      errors.push('Total amount must be a positive number')
    }

    if (!this.isValidDate(data.date)) {
      errors.push('Valid date is required')
    }

    // Business logic validation
    if (parseFloat(data.sold_length) > parseFloat(data.requested_length)) {
      errors.push('Sold length cannot exceed requested length')
    }

    const calculatedAmount = parseFloat(data.sold_length) * parseFloat(data.price_per_meter)
    if (Math.abs(calculatedAmount - parseFloat(data.total_amount)) > 0.01) {
      errors.push('Total amount does not match calculated value')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  // Inventory validation
  static validateInventoryItem(data) {
    const errors = []

    if (!this.isRequired(data.brand_name)) {
      errors.push('Brand name is required')
    }

    if (!this.isRequired(data.product_name)) {
      errors.push('Product name is required')
    }

    if (!this.isPositiveNumber(data.req_length)) {
      errors.push('Required length must be a positive number')
    }

    if (!this.isValidNumber(data.available_length, 0)) {
      errors.push('Available length must be a non-negative number')
    }

    if (!this.isPositiveNumber(data.price_per_meter)) {
      errors.push('Price per meter must be a positive number')
    }

    if (parseFloat(data.available_length) > parseFloat(data.req_length)) {
      errors.push('Available length cannot exceed required length')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  // Raw material validation
  static validateRawMaterial(data) {
    const errors = []

    if (!this.isRequired(data.material_name)) {
      errors.push('Material name is required')
    }

    if (!this.isValidNumber(data.current_quantity, 0)) {
      errors.push('Current quantity must be a non-negative number')
    }

    if (!this.isRequired(data.unit)) {
      errors.push('Unit is required')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  // User profile validation
  static validateUserProfile(data) {
    const errors = []

    if (!this.isRequired(data.first_name)) {
      errors.push('First name is required')
    }

    if (!this.isRequired(data.last_name)) {
      errors.push('Last name is required')
    }

    if (data.email && !this.isValidEmail(data.email)) {
      errors.push('Valid email is required')
    }

    if (data.phone && !this.isValidPhone(data.phone)) {
      errors.push('Valid phone number is required')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  // Generic form validation
  static validateForm(data, rules) {
    const errors = {}

    for (const field in rules) {
      const fieldRules = rules[field]
      const value = data[field]

      if (fieldRules.required && !this.isRequired(value)) {
        errors[field] = `${field} is required`
        continue
      }

      if (value && fieldRules.email && !this.isValidEmail(value)) {
        errors[field] = `${field} must be a valid email`
      }

      if (value && fieldRules.phone && !this.isValidPhone(value)) {
        errors[field] = `${field} must be a valid phone number`
      }

      if (value && fieldRules.number) {
        if (!this.isValidNumber(value, fieldRules.min, fieldRules.max)) {
          errors[field] = `${field} must be a valid number`
        }
      }

      if (value && fieldRules.minLength && !this.isValidLength(value, fieldRules.minLength)) {
        errors[field] = `${field} must be at least ${fieldRules.minLength} characters`
      }

      if (value && fieldRules.maxLength && !this.isValidLength(value, 0, fieldRules.maxLength)) {
        errors[field] = `${field} must not exceed ${fieldRules.maxLength} characters`
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    }
  }
}