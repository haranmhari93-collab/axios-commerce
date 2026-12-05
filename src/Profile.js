import React, { useState } from "react";
import OrderHistory from "./OrderHistory";
import { getUserStorageKey } from "./authStorage";

const PROFILE_KEY = "shopzoneProfile";
const MAX_PHOTO_SIZE = 10 * 1024 * 1024;
const MAX_PHOTO_DIMENSION = 480;
const EMPTY_PROFILE = {
    name: "",
    email: "",
    phone: "",
    address: "",
    photo: ""
};

function resizeProfilePhoto(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Could not read that image. Please try another photo."));
        reader.onload = () => {
            if (typeof reader.result !== "string") {
                reject(new Error("Could not read that image. Please try another photo."));
                return;
            }

            const image = new Image();
            image.onerror = () => reject(new Error("That image could not be opened. Please choose another."));
            image.onload = () => {
                if (!image.naturalWidth || !image.naturalHeight) {
                    reject(new Error("That image has no usable dimensions. Please choose another."));
                    return;
                }

                const scale = Math.min(1, MAX_PHOTO_DIMENSION / Math.max(image.width, image.height));
                const canvas = document.createElement("canvas");
                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);

                const context = canvas.getContext("2d");
                if (!context) {
                    reject(new Error("Your browser could not process this image."));
                    return;
                }

                try {
                    context.fillStyle = "#ffffff";
                    context.fillRect(0, 0, canvas.width, canvas.height);
                    context.drawImage(image, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL("image/jpeg", 0.82));
                } catch {
                    reject(new Error("Your browser could not process this image."));
                }
            };
            image.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

function ProfileAvatar({ photo, name, className = "" }) {
    const initial = name.trim().charAt(0).toUpperCase() || "S";

    return (
        <div className={`profile-avatar ${className}`}>
            {photo ? (
                <img src={photo} alt={`${name || "Profile"} photo`} />
            ) : (
                <span aria-hidden="true">{initial}</span>
            )}
        </div>
    );
}

function readProfile() {
    const savedProfile = localStorage.getItem(getUserStorageKey(PROFILE_KEY));
    return savedProfile
        ? { ...EMPTY_PROFILE, ...JSON.parse(savedProfile) }
        : { ...EMPTY_PROFILE };
}

function Profile() {
    const [profile, setProfile] = useState(readProfile);
    const [formData, setFormData] = useState({ ...EMPTY_PROFILE });
    const [isEditing, setIsEditing] = useState(false);
    const [isCardFlipped, setIsCardFlipped] = useState(false);
    const [savedMessage, setSavedMessage] = useState("");
    const [photoError, setPhotoError] = useState("");
    const [formError, setFormError] = useState("");
    const hasProfile = Boolean(profile.name);

    const openForm = () => {
        setFormData({ ...profile });
        setIsEditing(true);
        setIsCardFlipped(false);
        setSavedMessage("");
        setPhotoError("");
        setFormError("");
    };

    const closeForm = () => {
        setFormData({ ...profile });
        setIsEditing(false);
    };

    const handleChange = (event) => {
        setFormData((previous) => ({
            ...previous,
            [event.target.name]: event.target.value
        }));
    };

    const handlePhotoChange = async (event) => {
        const file = event.target.files && event.target.files[0];
        if (!file) {
            return;
        }

        setPhotoError("");
        if (!file.type.startsWith("image/")) {
            setPhotoError("Choose an image file to use as your profile photo.");
            event.target.value = "";
            return;
        }
        if (file.size > MAX_PHOTO_SIZE) {
            setPhotoError("Choose an image smaller than 10 MB.");
            event.target.value = "";
            return;
        }

        try {
            const photo = await resizeProfilePhoto(file);
            setFormData((previous) => ({ ...previous, photo }));
        } catch (error) {
            setPhotoError(error.message);
            event.target.value = "";
        }
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        setFormError("");
        try {
            localStorage.setItem(
                getUserStorageKey(PROFILE_KEY),
                JSON.stringify(formData)
            );
        } catch {
            setFormError("Could not save your details in this browser. Try a smaller photo and save again.");
            return;
        }
        setProfile({ ...formData });
        setIsEditing(false);
        setIsCardFlipped(false);
        setSavedMessage("Your details have been saved on this browser.");
    };

    const handleDelete = () => {
        if (!window.confirm("Delete your saved profile details?")) {
            return;
        }

        localStorage.removeItem(getUserStorageKey(PROFILE_KEY));
        setProfile({ ...EMPTY_PROFILE });
        setFormData({ ...EMPTY_PROFILE });
        setIsEditing(false);
        setIsCardFlipped(false);
        setPhotoError("");
        setFormError("");
        setSavedMessage("Your profile details have been deleted.");
    };

    return (
        <main className="profile-page">
            <header className="profile-heading">
                <span className="small-heading">YOUR ACCOUNT</span>
                <h1>Personal details</h1>
                <p>Double-click your profile card to add or edit your details.</p>
            </header>

            <div className="profile-flip-scene">
                <div className={`profile-flip-card${isCardFlipped ? " is-flipped" : ""}`}>
                    <section
                        className="profile-card-face profile-card-front"
                        onDoubleClick={() => setIsCardFlipped(true)}
                        aria-label="Profile details card"
                        aria-hidden={isCardFlipped}
                        inert={isCardFlipped}
                    >
                        <div className="profile-card-topline">
                            <span>SHOPZONE PROFILE</span>
                            <span className="profile-card-hint">DOUBLE-CLICK OR TAP MANAGE</span>
                        </div>

                        <div className="profile-identity">
                            <ProfileAvatar photo={profile.photo} name={profile.name} />
                            <div className="profile-identity-copy">
                                <span className="profile-eyebrow">PERSONAL ACCOUNT</span>
                                <h2>{profile.name || "Your profile"}</h2>
                                {hasProfile && <span className="profile-member-tag">Member</span>}
                            </div>
                        </div>

                        {hasProfile ? (
                            <>
                                <dl className="profile-details-list">
                                    <div>
                                        <dt>Email address</dt>
                                        <dd>{profile.email}</dd>
                                    </div>
                                    <div>
                                        <dt>Phone number</dt>
                                        <dd>{profile.phone}</dd>
                                    </div>
                                    <div className="profile-address">
                                        <dt>Address</dt>
                                        <dd>{profile.address}</dd>
                                    </div>
                                </dl>
                            </>
                        ) : (
                            <div className="profile-empty">
                                <p>Add your details and photo to personalize your account card.</p>
                            </div>
                        )}

                        <button
                            type="button"
                            className="profile-manage-btn"
                            onClick={() => setIsCardFlipped(true)}
                        >
                            Manage details
                        </button>
                    </section>

                    <section
                        className="profile-card-face profile-card-back"
                        aria-hidden={!isCardFlipped}
                        inert={!isCardFlipped}
                    >
                        <span className="profile-card-topline">PROFILE SETTINGS</span>
                        <div className="profile-identity profile-back-identity">
                            <ProfileAvatar photo={profile.photo} name={profile.name} />
                            <div className="profile-identity-copy">
                                <span className="profile-eyebrow">SHOPZONE MEMBER</span>
                                <h2>{profile.name || "Your profile"}</h2>
                                <span className="profile-back-status">
                                    {hasProfile ? "Your details are saved" : "Ready to personalize"}
                                </span>
                            </div>
                        </div>
                        {hasProfile && (
                            <dl className="profile-back-summary">
                                <div>
                                    <dt>Email</dt>
                                    <dd>{profile.email}</dd>
                                </div>
                                <div>
                                    <dt>Phone</dt>
                                    <dd>{profile.phone}</dd>
                                </div>
                            </dl>
                        )}
                        <p>
                            {hasProfile
                                ? "Manage the personal details and photo shown on your profile card."
                                : "Add your contact details and a profile photo."}
                        </p>
                        <div className="profile-card-actions">
                            <button
                                type="button"
                                className="profile-save-btn"
                                onClick={openForm}
                            >
                                {hasProfile ? "Edit details" : "+ Add details"}
                            </button>
                            {hasProfile && (
                                <button
                                    type="button"
                                    className="profile-delete-btn"
                                    onClick={handleDelete}
                                >
                                    Delete details
                                </button>
                            )}
                            <button
                                type="button"
                                className="profile-cancel-btn"
                                onClick={() => setIsCardFlipped(false)}
                            >
                                Back to details
                            </button>
                        </div>
                    </section>
                </div>
            </div>

            {isEditing && (
                <section className="profile-edit-panel">
                    <div className="profile-panel-heading">
                        <div>
                            <h2>{hasProfile ? "Edit details" : "Add your details"}</h2>
                            <p>Saved only in this browser on this device.</p>
                        </div>
                        <button
                            type="button"
                            className="profile-close-btn"
                            aria-label="Close profile form"
                            onClick={closeForm}
                        >
                            ×
                        </button>
                    </div>

                    <form className="profile-form" onSubmit={handleSubmit}>
                        <label htmlFor="profile-name">Name</label>
                        <input
                            id="profile-name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />

                        <div className="profile-photo-field">
                            <label htmlFor="profile-photo">Profile photo</label>
                            <div className="profile-photo-control">
                                <ProfileAvatar
                                    photo={formData.photo}
                                    name={formData.name}
                                    className="profile-avatar-preview"
                                />
                                <div className="profile-photo-input-wrap">
                                    <input
                                        id="profile-photo"
                                        type="file"
                                        accept="image/*"
                                        onChange={handlePhotoChange}
                                    />
                                    <span>Choose an image (up to 10 MB)</span>
                                    {formData.photo && (
                                        <button
                                            type="button"
                                            className="profile-remove-photo"
                                            onClick={() => {
                                                setFormData((previous) => ({ ...previous, photo: "" }));
                                                setPhotoError("");
                                            }}
                                        >
                                            Remove photo
                                        </button>
                                    )}
                                </div>
                            </div>
                            {photoError && <p className="profile-form-error" role="alert">{photoError}</p>}
                        </div>

                        <label htmlFor="profile-email">Email address</label>
                        <input
                            id="profile-email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />

                        <label htmlFor="profile-phone">Phone number</label>
                        <input
                            id="profile-phone"
                            name="phone"
                            type="tel"
                            autoComplete="tel"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                        />

                        <label htmlFor="profile-address">Address</label>
                        <textarea
                            id="profile-address"
                            name="address"
                            autoComplete="street-address"
                            value={formData.address}
                            onChange={handleChange}
                            rows="3"
                            required
                        />

                        <div className="profile-form-actions">
                            <button type="submit" className="profile-save-btn">
                                Save details
                            </button>
                            {hasProfile && (
                                <button
                                    type="button"
                                    className="profile-delete-btn"
                                    onClick={handleDelete}
                                >
                                    Delete details
                                </button>
                            )}
                            <button
                                type="button"
                                className="profile-cancel-btn"
                                onClick={closeForm}
                            >
                                Cancel
                            </button>
                        </div>
                        {formError && <p className="profile-form-error" role="alert">{formError}</p>}
                    </form>
                </section>
            )}

            <OrderHistory embedded />

            {savedMessage && (
                <p className="profile-saved-message" role="status">
                    {savedMessage}
                </p>
            )}
        </main>
    );
}

export default Profile;
