import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_ORDERS,
  PRODUCTS,
  PROMO_CODES,
} from '../data/pharmacyData';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  formatRupees,
} from '../utils/currency';

const StoreContext = createContext(null);

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

const DEFAULT_ADDRESSES = [
  {
    id: 'addr-1',
    label: 'Home',
    fullName: 'Anushka Khan',
    phone: '+1 (555) 234-8910',
    street: '420 Oakridge Avenue, Apt 4B',
    city: 'Seattle, WA',
    postalCode: '98101',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Office',
    fullName: 'Anushka Khan',
    phone: '+1 (555) 234-8910',
    street: '1120 Pine Street, Suite 310',
    city: 'Seattle, WA',
    postalCode: '98101',
    isDefault: false,
  },
];

const DEFAULT_PRESCRIPTIONS = [
  {
    id: 'rx-sample-1',
    fileName: 'Dr_Siddiqui_Prescription_Nov2026.pdf',
    fileSize: '420 KB',
    uploadedAt: '2026-11-08 09:50 AM',
    doctorName: 'Dr. Kamran Siddiqui',
    notes: 'Amoxil 500mg course — 7 days',
    status: 'Verified by Pharmacist',
  },
];

const DEFAULT_REMINDERS = [
  {
    id: 'rem-1',
    medicineName: 'Vitality Balance Daily Multivitamin',
    dosage: '1 Capsule after breakfast',
    time: '08:30',
    frequency: 'Daily',
    active: true,
  },
  {
    id: 'rem-2',
    medicineName: 'Zenith Omega-3 1000mg + D3',
    dosage: '1 Softgel with dinner',
    time: '20:00',
    frequency: 'Daily',
    active: true,
  },
];

const DEFAULT_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Order #MF-2026-1042 Out for Delivery',
    message: 'Your MediFlow courier is on the way. Expected window: 4:00 PM – 6:30 PM.',
    createdAt: 'Today, 8:40 AM',
    read: false,
    type: 'order',
    link: '/track-order?id=MF-2026-1042',
  },
  {
    id: 'notif-2',
    title: 'Prescription Verified by Pharmacist',
    message: 'Dr_Siddiqui_Prescription_Nov2026.pdf has been cleared and archived in your account.',
    createdAt: 'Nov 08, 10:42 AM',
    read: true,
    type: 'prescription',
    link: '/account?tab=prescriptions',
  },
];

export const StoreProvider = ({ children }) => {
  const [cart, setCart] = useState(() => readStorage('mediflow_cart', []));
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);
  const [wishlist, setWishlist] = useState(() =>
    readStorage('mediflow_wishlist', ['mf-vit-01', 'mf-dev-01'])
  );
  const [recentlyViewed, setRecentlyViewed] = useState(() =>
    readStorage('mediflow_recent', ['mf-med-01', 'mf-vit-01', 'mf-skn-01'])
  );
  const [user, setUser] = useState(() =>
    readStorage('mediflow_user', {
      id: 'cust-1',
      name: 'Anushka Khan',
      email: 'anushkakhan068@gmail.com',
      phone: '+1 (555) 234-8910',
      memberSince: 'March 2025',
    })
  );
  const [addresses, setAddresses] = useState(() =>
    readStorage('mediflow_addresses', DEFAULT_ADDRESSES)
  );
  const [prescriptions, setPrescriptions] = useState(() =>
    readStorage('mediflow_prescriptions', DEFAULT_PRESCRIPTIONS)
  );
  const [orders, setOrders] = useState(() =>
    readStorage('mediflow_orders_pkr', INITIAL_ORDERS)
  );
  const [reminders, setReminders] = useState(() =>
    readStorage('mediflow_reminders', DEFAULT_REMINDERS)
  );
  const [notifications, setNotifications] = useState(() =>
    readStorage('mediflow_notifications', DEFAULT_NOTIFICATIONS)
  );
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem('mediflow_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('mediflow_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('mediflow_recent', JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  useEffect(() => {
    localStorage.setItem('mediflow_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('mediflow_addresses', JSON.stringify(addresses));
  }, [addresses]);

  useEffect(() => {
    localStorage.setItem('mediflow_prescriptions', JSON.stringify(prescriptions));
  }, [prescriptions]);

  useEffect(() => {
    localStorage.setItem('mediflow_orders_pkr', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('mediflow_reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem('mediflow_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const showToast = (message, variant = 'success') => {
    const id = Date.now();
    setToast({ id, message, variant });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
  }, [cart]);

  const cartHasRx = useMemo(() => {
    return cart.some((item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      return Boolean(product?.requiresPrescription);
    });
  }, [cart]);

  const addToCart = (productId, quantity = 1, prescriptionId) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product || !product.inStock) {
      showToast('This item is currently out of stock.', 'warning');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId
            ? {
                ...i,
                quantity: Math.min(i.quantity + quantity, product.stockCount),
                prescriptionId: prescriptionId || i.prescriptionId,
              }
            : i
        );
      }
      return [...prev, { productId, quantity, prescriptionId }];
    });

    if (product.requiresPrescription) {
      showToast(`${product.name} added. Prescription verification required at checkout.`, 'info');
    } else {
      showToast(`${product.name} added to cart.`, 'success');
    }
  };

  const updateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const product = PRODUCTS.find((p) => p.id === productId);
    const maxQty = product?.stockCount || 99;
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: Math.min(quantity, maxQty) } : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => setCart([]);

  const attachPrescriptionToCart = (prescriptionId) => {
    setCart((prev) =>
      prev.map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        return product?.requiresPrescription ? { ...item, prescriptionId } : item;
      })
    );
  };

  const toggleWishlist = (productId) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(
        exists
          ? `${product?.name ?? 'Item'} removed from wishlist.`
          : `${product?.name ?? 'Item'} saved to wishlist.`,
        'info'
      );
      return next;
    });
  };

  const markProductViewed = (productId) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      return [productId, ...filtered].slice(0, 8);
    });
  };

  const login = (email, name) => {
    const cleanName =
      name?.trim() ||
      email
        .split('@')[0]
        .replace(/[._-]/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    setUser({
      id: `cust-${Date.now()}`,
      name: cleanName,
      email,
      phone: '+1 (555) 234-8910',
      memberSince: 'November 2026',
    });
    showToast(`Welcome back, ${cleanName}.`, 'success');
  };

  const register = (payload) => {
    setUser({
      id: `cust-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      memberSince: 'November 2026',
    });
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: 'Welcome to MediFlow Pharmacy',
        message: 'Your customer account is active. Manage prescriptions, addresses, and orders anytime.',
        createdAt: 'Just now',
        read: false,
        type: 'order',
        link: '/account',
      },
      ...prev,
    ]);
    showToast('Account created successfully.', 'success');
  };

  const logout = () => {
    setUser(null);
    showToast('You have been signed out.', 'info');
  };

  const updateProfile = (payload) => {
    setUser((prev) => (prev ? { ...prev, name: payload.name, phone: payload.phone } : prev));
    showToast('Profile details updated.', 'success');
  };

  const addAddress = (address) => {
    const newAddr = {
      ...address,
      id: `addr-${Date.now()}`,
    };
    setAddresses((prev) => {
      const base = newAddr.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
      return [newAddr, ...base];
    });
    showToast('Delivery address saved.', 'success');
  };

  const deleteAddress = (id) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast('Address removed.', 'info');
  };

  const setDefaultAddress = (id) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    showToast('Default delivery address updated.', 'success');
  };

  const uploadPrescription = (payload) => {
    const record = {
      id: `rx-${Date.now()}`,
      fileName: payload.fileName,
      fileSize: payload.fileSize,
      uploadedAt: new Date().toLocaleString([], {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      doctorName: payload.doctorName || 'Attending Physician',
      notes: payload.notes || 'Uploaded for pharmacist verification',
      status: 'Pending Pharmacist Review',
    };
    setPrescriptions((prev) => [record, ...prev]);
    attachPrescriptionToCart(record.id);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: 'Prescription Received for Verification',
        message: `${record.fileName} is queued for licensed pharmacist review.`,
        createdAt: 'Just now',
        read: false,
        type: 'prescription',
        link: '/account?tab=prescriptions',
      },
      ...prev,
    ]);
    showToast('Prescription uploaded for pharmacist review.', 'success');
    return record;
  };

  const calculateDiscount = (subtotal, code) => {
    if (!code) return { amount: 0, valid: false };
    const normalized = code.trim().toUpperCase();
    const promo = PROMO_CODES.find((p) => p.code === normalized);
    if (!promo) return { amount: 0, valid: false };
    if (subtotal < promo.minSubtotal) {
      return { amount: 0, valid: false, label: `Requires ${formatRupees(promo.minSubtotal)} minimum` };
    }
    if ('discountPercent' in promo && promo.discountPercent) {
      return {
        amount: Math.round((subtotal * promo.discountPercent) / 100),
        valid: true,
        label: promo.title,
      };
    }
    if ('discountFixed' in promo && promo.discountFixed) {
      return {
        amount: promo.discountFixed,
        valid: true,
        label: promo.title,
      };
    }
    return { amount: 0, valid: false };
  };

  const placeOrder = (payload) => {
    const subtotal = Math.round(cartSubtotal);
    const discountInfo = calculateDiscount(subtotal, payload.promoCode);
    const discount = discountInfo.valid ? discountInfo.amount : 0;
    const afterDiscount = Math.max(0, subtotal - discount);
    const shippingFee = afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const total = Math.round(afterDiscount + shippingFee);
    const orderNum = `MF-2026-${Math.floor(1050 + Math.random() * 8900)}`;

    const items = cart
      .map((item) => {
        const p = PRODUCTS.find((prod) => prod.id === item.productId);
        if (!p) return null;
        return {
          productId: p.id,
          name: p.name,
          brand: p.brand,
          packSize: p.packSize,
          price: p.price,
          quantity: item.quantity,
          image: p.image,
          requiresPrescription: p.requiresPrescription,
        };
      })
      .filter(Boolean);

    const hasRx = items.some((i) => i.requiresPrescription);
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newOrder = {
      id: orderNum,
      createdAt: new Date().toISOString(),
      status: hasRx ? 'Order Placed' : 'Pharmacist Verified',
      paymentMethod: payload.paymentMethod,
      paymentStatus:
        payload.paymentMethod === 'Online Card / Bank Payment' ? 'Paid' : 'Pay on Delivery',
      subtotal,
      discount,
      shippingFee,
      total,
      promoCode: discountInfo.valid ? payload.promoCode?.trim().toUpperCase() : undefined,
      shippingAddress: payload.shippingAddress,
      prescriptionId: payload.prescriptionId,
      trackingNumber: `TRK-MF-${Math.floor(890000 + Math.random() * 99999)}`,
      estimatedDelivery: 'Within 24 Hours (Express Pharmacy Dispatch)',
      items,
      timeline: [
        {
          step: 'Order Placed',
          completed: true,
          timestamp: `Today, ${nowLabel}`,
          note: 'Order received by MediFlow Central Dispensary.',
        },
        {
          step: 'Pharmacist Verified',
          completed: !hasRx,
          timestamp: hasRx ? undefined : `Today, ${nowLabel}`,
          note: hasRx
            ? 'Pending licensed pharmacist verification of attached prescription.'
            : 'OTC & wellness items verified for dispatch.',
        },
        {
          step: 'Packed & Sealed',
          completed: false,
          note: 'Will be packed in tamper-evident protective packaging.',
        },
        {
          step: 'Out for Delivery',
          completed: false,
          note: 'Assigned to MediFlow courier fleet.',
        },
        {
          step: 'Delivered',
          completed: false,
          note: 'Handed over at delivery address.',
        },
      ],
    };

    setOrders((prev) => [newOrder, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: `Order #${newOrder.id} Confirmed`,
        message: hasRx
          ? 'Your order and prescription are queued for pharmacist verification.'
          : 'Your order has been verified and is preparing for dispatch.',
        createdAt: 'Just now',
        read: false,
        type: 'order',
        link: `/track-order?id=${newOrder.id}`,
      },
      ...prev,
    ]);
    clearCart();
    showToast(`Order #${newOrder.id} placed successfully!`, 'success');
    return newOrder;
  };

  const quickReorder = (order) => {
    let addedCount = 0;
    order.items.forEach((item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (product && product.inStock) {
        addToCart(product.id, item.quantity, order.prescriptionId);
        addedCount += 1;
      }
    });
    if (addedCount > 0) {
      setIsCartOpen(true);
    } else {
      showToast('Items from this order are currently out of stock.', 'warning');
    }
  };

  const addReminder = (reminder) => {
    const next = {
      ...reminder,
      id: `rem-${Date.now()}`,
      active: true,
    };
    setReminders((prev) => [next, ...prev]);
    showToast(`Reminder set for ${reminder.medicineName}.`, 'success');
  };

  const toggleReminder = (id) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r))
    );
  };

  const deleteReminder = (id) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
    showToast('Reminder deleted.', 'info');
  };

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const markNotificationRead = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <StoreContext.Provider
      value={{
        products: PRODUCTS,
        cart,
        cartCount,
        cartSubtotal,
        cartHasRx,
        isCartOpen,
        setIsCartOpen,
        quickViewProduct,
        setQuickViewProduct,
        isPrescriptionModalOpen,
        setIsPrescriptionModalOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        attachPrescriptionToCart,
        wishlist,
        toggleWishlist,
        recentlyViewed,
        markProductViewed,
        user,
        login,
        register,
        logout,
        updateProfile,
        addresses,
        addAddress,
        deleteAddress,
        setDefaultAddress,
        prescriptions,
        uploadPrescription,
        orders,
        placeOrder,
        quickReorder,
        reminders,
        addReminder,
        toggleReminder,
        deleteReminder,
        notifications,
        unreadNotificationsCount,
        markNotificationRead,
        markAllNotificationsRead,
        toast,
        showToast,
        calculateDiscount,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
