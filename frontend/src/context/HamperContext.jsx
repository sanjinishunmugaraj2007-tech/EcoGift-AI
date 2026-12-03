import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';

const HamperContext = createContext(null);

const createInitialDraft = () => ({
  hamperId: null,
  name: 'Custom Corporate Eco-Hamper',
  occasion: 'Corporate Events',
  hamperCount: 25,
  budget: 1500,
  includeEcoPackaging: true,
  personalization: {
    includeMessageCard: false,
    message: '',
    includeBranding: false,
    brandingNotes: '',
    logoUrl: '',
  },
  items: [], // [{ product, quantity }]
});

export const HamperProvider = ({ children }) => {
  const { user } = useAuth();
  const storageKey = user?.id ? `ecogift_hamper_${user.id}` : 'ecogift_hamper_guest';

  const [draft, setDraft] = useState(createInitialDraft);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setDraft({ ...createInitialDraft(), ...JSON.parse(saved) });
      } else {
        setDraft(createInitialDraft());
      }
    } catch {
      setDraft(createInitialDraft());
    }
  }, [storageKey]);

  const persist = (updater) => {
    setDraft((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const addProduct = (product, qty = 1) => {
    persist((prev) => {
      const existing = prev.items.find((i) => i.product._id === product._id);
      if (existing) {
        return {
          ...prev,
          items: prev.items.map((i) =>
            i.product._id === product._id
              ? { ...i, quantity: Math.min(20, i.quantity + qty) }
              : i
          ),
        };
      }
      return {
        ...prev,
        items: [...prev.items, { product, quantity: qty }],
      };
    });
  };

  const addRecommendedBundle = (products, meta = {}) => {
    persist((prev) => {
      const nextItems = [...prev.items];
      for (const product of products) {
        if (!nextItems.some((i) => i.product._id === product._id)) {
          nextItems.push({ product, quantity: 1 });
        }
      }
      return {
        ...prev,
        hamperId: null,
        occasion: meta.occasion || prev.occasion,
        hamperCount: meta.recipients || prev.hamperCount,
        budget: meta.budgetPerHamper || prev.budget,
        items: nextItems,
      };
    });
  };

  const updateItemQuantity = (productId, nextQty) => {
    persist((prev) => {
      if (nextQty <= 0) {
        return {
          ...prev,
          items: prev.items.filter((i) => i.product._id !== productId),
        };
      }
      return {
        ...prev,
        items: prev.items.map((i) =>
          i.product._id === productId
            ? { ...i, quantity: Math.min(20, Math.max(1, nextQty)) }
            : i
        ),
      };
    });
  };

  const removeItem = (productId) => {
    persist((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.product._id !== productId),
    }));
  };

  const updateMeta = (partial) => {
    persist((prev) => ({ ...prev, ...partial }));
  };

  const updatePersonalization = (partial) => {
    persist((prev) => ({
      ...prev,
      personalization: { ...prev.personalization, ...partial },
    }));
  };

  const loadSavedHamper = (hamperDoc) => {
    const validItems = (hamperDoc.items || [])
      .filter((i) => i.productId && typeof i.productId === 'object')
      .map((i) => ({
        product: i.productId,
        quantity: i.quantity,
      }));

    persist({
      hamperId: hamperDoc._id,
      name: hamperDoc.name || 'Custom Corporate Eco-Hamper',
      occasion: hamperDoc.occasion || 'Corporate Events',
      hamperCount: hamperDoc.hamperCount || 25,
      budget: hamperDoc.budget || 1500,
      includeEcoPackaging: hamperDoc.includeEcoPackaging !== false,
      personalization: {
        includeMessageCard: Boolean(hamperDoc.personalization?.includeMessageCard),
        message: hamperDoc.personalization?.message || '',
        includeBranding: Boolean(hamperDoc.personalization?.includeBranding),
        brandingNotes: hamperDoc.personalization?.brandingNotes || '',
        logoUrl: hamperDoc.personalization?.logoUrl || '',
      },
      items: validItems,
    });
  };

  const resetHamper = () => {
    persist(createInitialDraft());
  };

  const totalItemUnitsPerHamper = draft.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <HamperContext.Provider
      value={{
        draft,
        totalItemUnitsPerHamper,
        addProduct,
        addRecommendedBundle,
        updateItemQuantity,
        removeItem,
        updateMeta,
        updatePersonalization,
        loadSavedHamper,
        resetHamper,
      }}
    >
      {children}
    </HamperContext.Provider>
  );
};

export const useHamper = () => {
  const ctx = useContext(HamperContext);
  if (!ctx) throw new Error('useHamper must be used within HamperProvider');
  return ctx;
};
