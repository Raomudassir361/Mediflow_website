import {
  CATEGORIES as DEFAULT_CATEGORIES,
  PRODUCTS as DEFAULT_PRODUCTS,
  PRODUCT_IMAGES,
} from '../models/pharmacyModel';

const slugify = (value = '') =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function mapCategory(category) {
  const name = category.name || 'Other';
  const slug = slugify(name);
  const defaults = DEFAULT_CATEGORIES.find((item) => item.slug === slug);
  return {
    id: String(category._id || category.id || ''),
    slug,
    name,
    description: category.description || defaults?.description || 'Browse medicines and healthcare essentials in this department.',
    iconName: defaults?.iconName || 'Pill',
    image: defaults?.image || PRODUCT_IMAGES.medicine,
    highlights: defaults?.highlights || [],
  };
}

export function mapMedicine(medicine, featured = false) {
  const categoryName =
    typeof medicine.category === 'object' ? medicine.category?.name : medicine.category;
  const stockLabel = medicine.stockLabel || 'out';
  const image = medicine.image || PRODUCT_IMAGES.medicine;
  const price = Number(medicine.sellingPrice || 0);
  const defaultProduct = DEFAULT_PRODUCTS.find(
    (product) => product.name.toLowerCase() === String(medicine.name || '').toLowerCase()
  );
  const medicineTags = Array.isArray(medicine.tags)
    ? medicine.tags.map((tag) => String(tag).toLowerCase())
    : [];
  const defaultTags = (defaultProduct?.tags || []).filter((tag) => tag !== 'offer');
  const tags = Array.from(new Set([
    ...defaultTags,
    ...medicineTags.filter((tag) => tag !== 'offer'),
    ...(medicine.onOffer === true ? ['offer'] : []),
    ...(featured ? ['featured'] : []),
  ]));

  return {
    id: String(medicine.id || medicine._id),
    name: medicine.name,
    brand: medicine.brand || medicine.manufacturer || 'MediFlow',
    genericName: medicine.genericName || medicine.strength || '',
    category: categoryName || 'Other',
    categorySlug: slugify(categoryName || 'other'),
    price,
    originalPrice: medicine.originalPrice != null
      ? Number(medicine.originalPrice)
      : medicine.compareAtPrice != null
        ? Number(medicine.compareAtPrice)
        : defaultProduct?.originalPrice,
    packSize: medicine.packSize || [medicine.strength, medicine.dosageForm].filter(Boolean).join(' · ') || 'Healthcare product',
    dosageForm: medicine.dosageForm || '',
    inStock: stockLabel !== 'out',
    stockLabel,
    requiresPrescription: Boolean(medicine.prescriptionRequired),
    rating: 0,
    reviewCount: 0,
    image,
    tags,
    shortDescription: medicine.description || '',
    activeIngredients: medicine.activeIngredients || medicine.genericName || '',
    usageDirections: '',
    storageInfo: medicine.storageInfo || '',
    warnings: medicine.prescriptionRequired ? 'Prescription required. Pharmacist verification is required before dispensing.' : '',
    reviews: [],
  };
}

export function mapAddress(address) {
  return {
    id: String(address._id || address.id),
    label: address.label || 'Address',
    fullName: address.name || '',
    phone: address.phone || '',
    street: address.line1 || '',
    city: address.city || '',
    area: address.area || '',
    postalCode: '',
    isDefault: Boolean(address.isDefault),
  };
}

const humanizeStatus = (status = '') =>
  status.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

export function mapOrder(order) {
  const id = String(order._id || order.id);
  const timelineEntries = order.timeline?.length
    ? order.timeline
    : [{ status: order.status, at: order.updatedAt || order.createdAt }];
  const timeline = timelineEntries.map((entry) => ({
    step: humanizeStatus(entry.status),
    completed: true,
    timestamp: entry.at ? new Date(entry.at).toLocaleString() : '',
    note: entry.note || '',
  }));
  const shippingAddress = order.address || {};

  return {
    id: order.orderNo || id,
    backendId: id,
    status: humanizeStatus(order.status),
    paymentMethod: order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online',
    paymentStatus: humanizeStatus(order.paymentStatus),
    subtotal: Number(order.subtotal || 0),
    discount: Number(order.discount || 0),
    shippingFee: Number(order.deliveryCharge || 0),
    total: Number(order.total || 0),
    createdAt: order.createdAt,
    shippingAddress: {
      fullName: shippingAddress.name || '',
      phone: shippingAddress.phone || '',
      street: shippingAddress.line1 || '',
      city: [shippingAddress.area, shippingAddress.city].filter(Boolean).join(', '),
      postalCode: '',
    },
    items: (order.items || []).map((item) => ({
      productId: String(item.medicine?._id || item.medicine || ''),
      name: item.name || 'Medicine',
      brand: '',
      packSize: '',
      price: Number(item.price || 0),
      quantity: Number(item.qty || 0),
      image: PRODUCT_IMAGES.medicine,
      requiresPrescription: Boolean(order.prescription?.required),
    })),
    timeline,
    estimatedDelivery: '',
    prescriptionId: order.prescription?.files?.[0] || '',
  };
}
