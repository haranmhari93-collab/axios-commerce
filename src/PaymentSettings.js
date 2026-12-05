import React, { useState } from "react";
import { getPaymentSettings, savePaymentSettings } from "./shopStorage";

const MAX_QR_SIZE = 1024 * 1024;

function readQrFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Could not read that QR image."));
        reader.onload = () => {
            if (typeof reader.result !== "string") {
                reject(new Error("Could not read that QR image."));
                return;
            }

            resolve(reader.result);
        };
        reader.readAsDataURL(file);
    });
}

function PaymentSettings() {
    const [settings, setSettings] = useState(getPaymentSettings);
    const [saveMessage, setSaveMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const handleChange = (event) => {
        setSettings((current) => ({
            ...current,
            [event.target.name]: event.target.value
        }));
        setSaveMessage("");
    };

    const handleQrChange = async (method, event) => {
        const file = event.target.files && event.target.files[0];
        if (!file) {
            return;
        }

        setErrorMessage("");
        setSaveMessage("");
        if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
            setErrorMessage("Upload a PNG, JPG, or WebP QR image.");
            event.target.value = "";
            return;
        }
        if (file.size > MAX_QR_SIZE) {
            setErrorMessage("QR images must be 1 MB or smaller.");
            event.target.value = "";
            return;
        }

        try {
            const qrImage = await readQrFile(file);
            setSettings((current) => ({ ...current, [`${method}Qr`]: qrImage }));
        } catch (error) {
            setErrorMessage(error.message);
            event.target.value = "";
        }
    };

    const handleSave = (event) => {
        event.preventDefault();
        setErrorMessage("");

        try {
            savePaymentSettings(settings);
            setSaveMessage("Payment details saved in this browser.");
        } catch {
            setErrorMessage("Could not save payment details. Try smaller QR images or free browser storage.");
        }
    };

    const handleRemoveQr = (method) => {
        setSettings((current) => ({ ...current, [`${method}Qr`]: "" }));
        setSaveMessage("");
        setErrorMessage("");
    };

    return (
        <section className="admin-payment-section">
            <header className="payment-settings-heading">
                <div>
                    <span className="small-heading">CHECKOUT SETUP</span>
                    <h2>Payment methods</h2>
                    <p>Add your receiving details and separate QR codes for GPay and PhonePe.</p>
                </div>
                <span className="payment-demo-badge">MANUAL DEMO</span>
            </header>

            <form className="payment-settings-form" onSubmit={handleSave}>
                <div className="payment-bank-fields">
                    <label>
                        Payee / account holder name
                        <input
                            name="payeeName"
                            value={settings.payeeName}
                            onChange={handleChange}
                            autoComplete="name"
                            placeholder="Name shown to customers"
                        />
                    </label>
                    <label>
                        Bank name
                        <input
                            name="bankName"
                            value={settings.bankName}
                            onChange={handleChange}
                            autoComplete="organization"
                            placeholder="Optional"
                        />
                    </label>
                    <label>
                        Bank account number
                        <input
                            name="accountNumber"
                            value={settings.accountNumber}
                            onChange={handleChange}
                            inputMode="numeric"
                            autoComplete="off"
                            placeholder="Optional"
                        />
                    </label>
                    <label>
                        IFSC code
                        <input
                            name="ifscCode"
                            value={settings.ifscCode}
                            onChange={handleChange}
                            autoComplete="off"
                            placeholder="Optional"
                        />
                    </label>
                </div>

                <div className="payment-provider-grid">
                    <section className="payment-provider-settings">
                        <div className="payment-provider-title">
                            <span className="payment-method-icon payment-gpay-icon" aria-hidden="true">G</span>
                            <div>
                                <h3>Google Pay</h3>
                                <p>A QR code, UPI ID, or phone number enables this option.</p>
                            </div>
                        </div>
                        <label>
                            GPay phone number
                            <input
                                name="gpayNumber"
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                value={settings.gpayNumber}
                                onChange={handleChange}
                                placeholder="Optional"
                            />
                        </label>
                        <label>
                            GPay UPI ID
                            <input
                                name="gpayUpiId"
                                value={settings.gpayUpiId}
                                onChange={handleChange}
                                placeholder="name@bank"
                            />
                        </label>
                        <label className="payment-qr-upload">
                            GPay QR code
                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(event) => handleQrChange("gpay", event)}
                            />
                            <span>PNG, JPG, or WebP · up to 1 MB</span>
                        </label>
                        {settings.gpayQr && (
                            <div className="payment-qr-preview">
                                <img src={settings.gpayQr} alt="GPay QR code preview" />
                                <button type="button" onClick={() => handleRemoveQr("gpay")}>
                                    Remove QR
                                </button>
                            </div>
                        )}
                    </section>

                    <section className="payment-provider-settings">
                        <div className="payment-provider-title">
                            <span className="payment-method-icon payment-phonepe-icon" aria-hidden="true">P</span>
                            <div>
                                <h3>PhonePe</h3>
                                <p>A QR code, UPI ID, or phone number enables this option.</p>
                            </div>
                        </div>
                        <label>
                            PhonePe phone number
                            <input
                                name="phonepeNumber"
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                value={settings.phonepeNumber}
                                onChange={handleChange}
                                placeholder="Optional"
                            />
                        </label>
                        <label>
                            PhonePe UPI ID
                            <input
                                name="phonepeUpiId"
                                value={settings.phonepeUpiId}
                                onChange={handleChange}
                                placeholder="name@bank"
                            />
                        </label>
                        <label className="payment-qr-upload">
                            PhonePe QR code
                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(event) => handleQrChange("phonepe", event)}
                            />
                            <span>PNG, JPG, or WebP · up to 1 MB</span>
                        </label>
                        {settings.phonepeQr && (
                            <div className="payment-qr-preview">
                                <img src={settings.phonepeQr} alt="PhonePe QR code preview" />
                                <button type="button" onClick={() => handleRemoveQr("phonepe")}>
                                    Remove QR
                                </button>
                            </div>
                        )}
                    </section>
                </div>

                <p className="payment-settings-note">
                    This demo stores payment details in this browser only. It does not connect to a payment gateway or verify transfers.
                </p>
                {errorMessage && <p className="payment-settings-error" role="alert">{errorMessage}</p>}
                {saveMessage && <p className="payment-settings-success" role="status">{saveMessage}</p>}
                <button type="submit" className="payment-settings-save">
                    Save payment settings
                </button>
            </form>
        </section>
    );
}

export default PaymentSettings;
