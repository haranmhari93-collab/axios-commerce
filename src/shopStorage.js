import { getDemoSession, getUserStorageKey } from "./authStorage";

const CART_KEY = "cart";
const WISHLIST_KEY = "wishlist";
const ORDER_HISTORY_KEY = "shopzoneOrderHistory";
const PAYMENT_SETTINGS_KEY = "shopzonePaymentSettings";
const EMPTY_PAYMENT_SETTINGS = {
    payeeName: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
    gpayNumber: "",
    gpayUpiId: "",
    gpayQr: "",
    phonepeNumber: "",
    phonepeUpiId: "",
    phonepeQr: ""
};

export function getWishlist() {
    return JSON.parse(localStorage.getItem(getUserStorageKey(WISHLIST_KEY)) || "[]");
}

export function toggleWishlist(product) {
    const wishlist = getWishlist();
    const isSaved = wishlist.some(
        (item) => String(item.id) === String(product.id)
    );
    const updatedWishlist = isSaved
        ? wishlist.filter((item) => String(item.id) !== String(product.id))
        : [...wishlist, product];

    localStorage.setItem(
        getUserStorageKey(WISHLIST_KEY),
        JSON.stringify(updatedWishlist)
    );
    return updatedWishlist;
}

export function addToCart(product) {
    const cartKey = getUserStorageKey(CART_KEY);
    const cart = JSON.parse(localStorage.getItem(cartKey) || "[]");
    const alreadyAdded = cart.some(
        (item) => String(item.id) === String(product.id)
    );

    if (alreadyAdded) {
        return false;
    }

    localStorage.setItem(
        cartKey,
        JSON.stringify([...cart, { ...product, quantity: 1 }])
    );
    return true;
}

export function getOrderHistory() {
    return JSON.parse(localStorage.getItem(getUserStorageKey(ORDER_HISTORY_KEY)) || "[]");
}

export function getPaymentSettings() {
    const savedSettings = localStorage.getItem(PAYMENT_SETTINGS_KEY);
    return savedSettings
        ? { ...EMPTY_PAYMENT_SETTINGS, ...JSON.parse(savedSettings) }
        : { ...EMPTY_PAYMENT_SETTINGS };
}

export function savePaymentSettings(settings) {
    localStorage.setItem(PAYMENT_SETTINGS_KEY, JSON.stringify(settings));
}

export function placeDemoOrder(items, payment = {}) {
    if (!getDemoSession()) {
        throw new Error("Sign in to confirm your order.");
    }

    if (items.length === 0) {
        throw new Error("Cannot place an order with an empty cart.");
    }

    const order = {
        id: `SZ-${Date.now()}`,
        purchasedAt: new Date().toISOString(),
        paymentMethod: payment.method || "demo",
        paymentMethodLabel: payment.label || "Demo checkout",
        paymentStatus: payment.method === "cod"
            ? "Pay on delivery"
            : "Awaiting manual verification",
        items: items.map((item) => ({ ...item })),
        total: items.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        )
    };

    localStorage.setItem(
        getUserStorageKey(ORDER_HISTORY_KEY),
        JSON.stringify([order, ...getOrderHistory()])
    );
    localStorage.setItem(getUserStorageKey(CART_KEY), "[]");

    return order;
}
