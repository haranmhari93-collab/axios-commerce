const USERS_KEY = "shopzoneDemoUsers";
const SESSION_KEY = "shopzoneDemoSession";
const GUEST_CART_KEY = "cart";
const PASSWORD_ITERATIONS = 120000;
const USERNAME_PATTERN = /^[A-Za-z0-9._-]{3,30}$/;

function readUsers() {
    const storedUsers = localStorage.getItem(USERS_KEY);
    if (!storedUsers) {
        return [];
    }

    const users = JSON.parse(storedUsers);
    if (!Array.isArray(users)) {
        throw new Error("Saved demo accounts are invalid. Clear the browser's demo auth data and try again.");
    }
    return users;
}

function toBase64(bytes) {
    let binary = "";
    bytes.forEach((value) => {
        binary += String.fromCharCode(value);
    });
    return window.btoa(binary);
}

function fromBase64(value) {
    return Uint8Array.from(window.atob(value), (character) => character.charCodeAt(0));
}

function getWebCrypto() {
    if (!window.crypto || !window.crypto.subtle) {
        throw new Error("Password hashing is unavailable. Open the app on localhost or HTTPS.");
    }
    return window.crypto;
}

async function hashPassword(password, salt) {
    const webCrypto = getWebCrypto();
    const passwordKey = await webCrypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password),
        "PBKDF2",
        false,
        ["deriveBits"]
    );
    const hash = await webCrypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt,
            iterations: PASSWORD_ITERATIONS,
            hash: "SHA-256"
        },
        passwordKey,
        256
    );

    return new Uint8Array(hash);
}

function hashesMatch(left, right) {
    if (left.length !== right.length) {
        return false;
    }

    let difference = 0;
    for (let index = 0; index < left.length; index += 1) {
        difference |= left[index] ^ right[index];
    }
    return difference === 0;
}

function validateCredentials(username, password) {
    if (!USERNAME_PATTERN.test(username)) {
        throw new Error("Username must be 3–30 characters using letters, numbers, dots, underscores, or hyphens.");
    }
    if (password.length < 8) {
        throw new Error("Password must contain at least 8 characters.");
    }
}

function moveGuestCartToUser(username) {
    const guestCartData = localStorage.getItem(GUEST_CART_KEY);
    if (!guestCartData) {
        return;
    }

    const guestCart = JSON.parse(guestCartData);
    if (!Array.isArray(guestCart)) {
        throw new Error("Your guest cart could not be read. Please review it before signing in.");
    }

    const userCartKey = `cart:${encodeURIComponent(username.toLowerCase())}`;
    const userCartData = localStorage.getItem(userCartKey);
    const userCart = userCartData ? JSON.parse(userCartData) : [];
    if (!Array.isArray(userCart)) {
        throw new Error("Your saved account cart could not be read.");
    }

    const mergedCart = [...userCart];
    guestCart.forEach((guestItem) => {
        const existingItem = mergedCart.find(
            (item) => String(item.id) === String(guestItem.id)
        );
        if (existingItem) {
            existingItem.quantity += guestItem.quantity;
        } else {
            mergedCart.push(guestItem);
        }
    });

    localStorage.setItem(userCartKey, JSON.stringify(mergedCart));
    localStorage.removeItem(GUEST_CART_KEY);
}

export function getDemoSession() {
    const storedSession = localStorage.getItem(SESSION_KEY);
    if (!storedSession) {
        return null;
    }

    const session = JSON.parse(storedSession);
    if (!session || typeof session.username !== "string") {
        throw new Error("Saved demo login is invalid. Please sign in again.");
    }
    return session;
}

export function getUserStorageKey(key) {
    const session = getDemoSession();
    return session
        ? `${key}:${encodeURIComponent(session.username.toLowerCase())}`
        : key;
}

export async function registerDemoUser(username, password) {
    const displayName = username.trim();
    validateCredentials(displayName, password);

    const users = readUsers();
    const normalizedUsername = displayName.toLowerCase();
    if (users.some((user) => user.normalizedUsername === normalizedUsername)) {
        throw new Error("That username is already registered. Please sign in instead.");
    }

    const salt = getWebCrypto().getRandomValues(new Uint8Array(16));
    const passwordHash = await hashPassword(password, salt);
    const newUser = {
        username: displayName,
        normalizedUsername,
        salt: toBase64(salt),
        passwordHash: toBase64(passwordHash)
    };

    localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));
    moveGuestCartToUser(displayName);
    const session = { username: displayName };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
}

export async function signInDemoUser(username, password) {
    const normalizedUsername = username.trim().toLowerCase();
    const user = readUsers().find(
        (account) => account.normalizedUsername === normalizedUsername
    );
    if (!user) {
        throw new Error("Username or password is incorrect.");
    }

    const actualHash = await hashPassword(password, fromBase64(user.salt));
    if (!hashesMatch(actualHash, fromBase64(user.passwordHash))) {
        throw new Error("Username or password is incorrect.");
    }

    moveGuestCartToUser(user.username);
    const session = { username: user.username };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
}

export function signOutDemoUser() {
    localStorage.removeItem(SESSION_KEY);
}
