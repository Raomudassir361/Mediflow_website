import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest, clearAccessToken, setAccessToken } from '../services/api';
import { mapAddress, mapCategory, mapMedicine, mapOrder } from '../utils/storeMapping';

const StoreContext = createContext(null);

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The feature remains usable for the current page when storage is unavailable.
  }
}

function addressRequest(address) {
  return {
    label: address.label || 'Address',
    name: address.fullName || address.name,
    phone: address.phone,
    city: address.city,
    area: address.area || '',
    line1: address.street || address.line1,
    isDefault: Boolean(address.isDefault),
  };
}

export const StoreProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [deliveryOptions, setDeliveryOptions] = useState({
    deliveryCharge: 0,
    freeDeliveryThreshold: 0,
  });
  const [paymentOptions, setPaymentOptions] = useState({ cod: true, online: false });
  const [cart, setCart] = useState(() => readStorage('mediflow_cart', []));
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);
  const [wishlist, setWishlist] = useState(() => readStorage('mediflow_wishlist', []));
  const [recentlyViewed, setRecentlyViewed] = useState(() => readStorage('mediflow_recent', []));
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [addresses, setAddresses] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reminders, setReminders] = useState(() => readStorage('mediflow_reminders', []));
  const [notifications, setNotifications] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, variant = 'success') => {
    const id = Date.now();
    setToast({ id, message, variant });
    window.setTimeout(() => {
      setToast((previous) => (previous?.id === id ? null : previous));
    }, 4200);
  }, []);

  const loadOrders = useCallback(async () => {
    const collected = [];
    let page = 1;
    let total;
    do {
      const response = await apiRequest(`/store/orders?page=${page}&limit=100`, { auth: true });
      collected.push(...(response.data || []).map(mapOrder));
      total = response.meta?.total ?? collected.length;
      page += 1;
    } while (collected.length < total);
    setOrders(collected);
    return collected;
  }, []);

  const loadCustomer = useCallback(async () => {
    const [accountResponse, profileResponse] = await Promise.all([
      apiRequest('/auth/me', { auth: true }),
      apiRequest('/store/me', { auth: true }),
    ]);
    const account = accountResponse.data;
    const profile = profileResponse.data;
    setUser({
      id: account.id,
      email: account.email,
      name: profile.name || account.name || '',
      phone: profile.phone || account.phone || '',
      memberSince: profile.createdAt
        ? new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
        : '',
    });
    setAddresses((profile.addresses || []).map(mapAddress));
    await loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    let mounted = true;

    async function loadCatalog() {
      setCatalogLoading(true);
      setCatalogError('');
      try {
        const [categoryResponse, settingsResponse, homeResponse, firstPage] = await Promise.all([
          apiRequest('/store/categories'),
          apiRequest('/store/settings'),
          apiRequest('/store/home'),
          apiRequest('/store/medicines?page=1&limit=100'),
        ]);
        const total = firstPage.meta?.total ?? (firstPage.data || []).length;
        const medicineResponses = [firstPage];
        for (let page = 2; (page - 1) * 100 < total; page += 1) {
          medicineResponses.push(
            await apiRequest(`/store/medicines?page=${page}&limit=100`)
          );
        }

        if (!mounted) return;
        const featuredIds = new Set(
          (homeResponse.data?.featuredMedicines || []).map((medicine) => String(medicine.id || medicine._id))
        );
        setCategories((categoryResponse.data || []).map(mapCategory));
        setProducts(medicineResponses.flatMap((response) =>
          (response.data || []).map((medicine) => mapMedicine(
            medicine,
            featuredIds.has(String(medicine.id || medicine._id))
          ))
        ));
        setDeliveryOptions({
          deliveryCharge: Number(settingsResponse.data?.deliveryCharge || 0),
          freeDeliveryThreshold: Number(settingsResponse.data?.freeDeliveryThreshold || 0),
        });
        setPaymentOptions(settingsResponse.data?.paymentOptions || { cod: true, online: false });
      } catch (error) {
        if (!mounted) return;
        setCatalogError(error.message);
        showToast(error.message, 'error');
      } finally {
        if (mounted) setCatalogLoading(false);
      }
    }

    async function restoreSession() {
      try {
        await loadCustomer();
      } catch (error) {
        if (error.status !== 401) showToast(error.message, 'error');
        clearAccessToken();
      } finally {
        if (mounted) setAuthLoading(false);
      }
    }

    loadCatalog();
    restoreSession();
    return () => {
      mounted = false;
    };
  }, [loadCustomer, showToast]);

  useEffect(() => persist('mediflow_cart', cart), [cart]);
  useEffect(() => persist('mediflow_wishlist', wishlist), [wishlist]);
  useEffect(() => persist('mediflow_recent', recentlyViewed), [recentlyViewed]);
  useEffect(() => persist('mediflow_reminders', reminders), [reminders]);
  useEffect(() => {
    if (catalogLoading || catalogError) return;
    const availableIds = new Set(products.map((product) => product.id));
    const currentItems = cart.filter((item) => availableIds.has(item.productId));
    if (currentItems.length !== cart.length) {
      showToast('Some saved cart items are no longer in the live catalog.', 'warning');
      setCart(currentItems);
    }
  }, [cart, catalogError, catalogLoading, products, showToast]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => {
      const product = products.find((candidate) => candidate.id === item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0),
    [cart, products]
  );
  const cartHasRx = useMemo(
    () => cart.some((item) => products.find((product) => product.id === item.productId)?.requiresPrescription),
    [cart, products]
  );

  const addToCart = (productId, quantity = 1, prescriptionId) => {
    const product = products.find((candidate) => candidate.id === productId);
    if (!product || !product.inStock) {
      showToast('This item is currently out of stock.', 'warning');
      return;
    }
    setCart((previous) => {
      const existing = previous.find((item) => item.productId === productId);
      if (existing) {
        return previous.map((item) =>
          item.productId === productId
            ? {
                ...item,
                quantity: Math.min(item.quantity + quantity, 99),
                prescriptionId: prescriptionId || item.prescriptionId,
              }
            : item
        );
      }
      return [...previous, { productId, quantity: Math.min(quantity, 99), prescriptionId }];
    });
    showToast(
      product.requiresPrescription
        ? `${product.name} added. Prescription verification is required.`
        : `${product.name} added to cart.`,
      product.requiresPrescription ? 'info' : 'success'
    );
  };

  const updateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      setCart((previous) => previous.filter((item) => item.productId !== productId));
      return;
    }
    setCart((previous) => previous.map((item) =>
      item.productId === productId ? { ...item, quantity: Math.min(quantity, 99) } : item
    ));
  };
  const removeFromCart = (productId) =>
    setCart((previous) => previous.filter((item) => item.productId !== productId));
  const clearCart = () => setCart([]);
  const attachPrescriptionToCart = (prescriptionId) =>
    setCart((previous) => previous.map((item) =>
      products.find((product) => product.id === item.productId)?.requiresPrescription
        ? { ...item, prescriptionId }
        : item
    ));

  const toggleWishlist = (productId) => {
    const product = products.find((candidate) => candidate.id === productId);
    setWishlist((previous) => {
      const exists = previous.includes(productId);
      showToast(
        exists ? `${product?.name || 'Item'} removed from wishlist.` : `${product?.name || 'Item'} saved to wishlist.`,
        'info'
      );
      return exists ? previous.filter((id) => id !== productId) : [...previous, productId];
    });
  };
  const markProductViewed = useCallback((productId) =>
    setRecentlyViewed((previous) => [productId, ...previous.filter((id) => id !== productId)].slice(0, 8)), []);

  const login = async (email, password) => {
    setAuthLoading(true);
    try {
      const response = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setAccessToken(response.data.accessToken);
      await loadCustomer();
      showToast('Signed in to your MediFlow account.', 'success');
    } finally {
      setAuthLoading(false);
    }
  };

  const register = async (payload) => {
    await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    showToast('Account created. Verify your email before signing in.', 'success');
  };

  const logout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch (error) {
      if (error.status !== 401) showToast(error.message, 'error');
    } finally {
      clearAccessToken();
      setUser(null);
      setAddresses([]);
      setOrders([]);
      setPrescriptions([]);
      setAuthLoading(false);
      showToast('You have been signed out.', 'info');
    }
  };

  const updateProfile = async (payload) => {
    try {
      const response = await apiRequest('/store/me', {
        auth: true,
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setUser((previous) => previous
        ? { ...previous, name: response.data.name, phone: response.data.phone || '' }
        : previous);
      showToast('Profile details updated.', 'success');
      return response.data;
    } catch (error) {
      showToast(error.message, 'error');
      return null;
    }
  };

  const addAddress = async (address) => {
    try {
      const response = await apiRequest('/store/me/addresses', {
        auth: true,
        method: 'POST',
        body: JSON.stringify(addressRequest(address)),
      });
      const created = mapAddress(response.data);
      setAddresses((previous) => [
        ...(created.isDefault ? previous.map((item) => ({ ...item, isDefault: false })) : previous),
        created,
      ]);
      showToast('Delivery address saved.', 'success');
      return created;
    } catch (error) {
      showToast(error.message, 'error');
      return null;
    }
  };

  const deleteAddress = async (id) => {
    try {
      await apiRequest(`/store/me/addresses/${id}`, { auth: true, method: 'DELETE' });
      setAddresses((previous) => previous.filter((address) => address.id !== id));
      showToast('Address removed.', 'info');
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const setDefaultAddress = async (id) => {
    try {
      const selected = addresses.find((address) => address.id === id);
      if (!selected) return;
      await apiRequest(`/store/me/addresses/${id}`, {
        auth: true,
        method: 'PUT',
        body: JSON.stringify({ isDefault: true }),
      });
      setAddresses((previous) => previous.map((address) => ({
        ...address,
        isDefault: address.id === id,
      })));
      showToast('Default delivery address updated.', 'success');
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const uploadPrescription = async (file) => {
    const formData = new FormData();
    formData.append('prescription', file);
    const response = await apiRequest('/store/uploads/prescription', {
      auth: true,
      method: 'POST',
      body: formData,
    });
    const record = {
      id: response.data.publicId,
      fileName: file.name,
      fileSize: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      uploadedAt: new Date().toLocaleString(),
      doctorName: '',
      notes: '',
      status: 'Pending Pharmacist Review',
    };
    setPrescriptions((previous) => [record, ...previous]);
    attachPrescriptionToCart(record.id);
    showToast('Prescription uploaded for pharmacist review.', 'success');
    return record;
  };

  const placeOrder = async (payload) => {
    const prescriptionFiles = [
      payload.prescriptionId,
      ...cart.map((item) => item.prescriptionId),
    ].filter(Boolean);
    const response = await apiRequest('/store/orders', {
      auth: true,
      method: 'POST',
      body: JSON.stringify({
        address: payload.addressId,
        paymentMethod: payload.paymentMethod,
        prescriptionFiles: [...new Set(prescriptionFiles)],
        items: cart.map((item) => ({ medicine: item.productId, qty: item.quantity })),
      }),
    });
    const order = mapOrder(response.data);
    setOrders((previous) => [order, ...previous]);
    clearCart();
    showToast(`Order ${order.id} placed successfully.`, 'success');
    return order;
  };

  const quickReorder = (order) => {
    let addedCount = 0;
    order.items.forEach((item) => {
      const product = products.find((candidate) => candidate.id === item.productId);
      if (product?.inStock) {
        addToCart(product.id, item.quantity, order.prescriptionId);
        addedCount += 1;
      }
    });
    if (addedCount) setIsCartOpen(true);
    else showToast('Items from this order are currently unavailable.', 'warning');
  };

  const addReminder = (reminder) => setReminders((previous) => [
    { ...reminder, id: `rem-${Date.now()}`, active: true },
    ...previous,
  ]);
  const toggleReminder = (id) =>
    setReminders((previous) => previous.map((reminder) =>
      reminder.id === id ? { ...reminder, active: !reminder.active } : reminder
    ));
  const deleteReminder = (id) =>
    setReminders((previous) => previous.filter((reminder) => reminder.id !== id));

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications]
  );
  const markNotificationRead = (id) =>
    setNotifications((previous) => previous.map((notification) =>
      notification.id === id ? { ...notification, read: true } : notification
    ));
  const markAllNotificationsRead = () =>
    setNotifications((previous) => previous.map((notification) => ({ ...notification, read: true })));

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        catalogLoading,
        catalogError,
        deliveryOptions,
        paymentOptions,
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
        authLoading,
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
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used inside StoreProvider');
  return context;
}
