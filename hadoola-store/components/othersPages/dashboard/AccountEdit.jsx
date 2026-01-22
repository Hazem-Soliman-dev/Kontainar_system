"use client";
import React, { useState, useEffect } from "react";
import { authAPI } from "@/services/api";
import { useContextElement } from "@/context/Context";
import { useTranslation } from "react-i18next";

export default function AccountEdit() {
  const { t } = useTranslation();
  const { user, refetchProfile } = useContextElement();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Profile form state
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
  });

  // Password form state
  const [passwordData, setPasswordData] = useState({
    current_password: "",
    password: "",
    password_confirmation: "",
  });

  // Load user data on mount
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || "",
        email: user.email || "",
      });
    }
  }, [user]);

  // Handle profile update
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await authAPI.updateProfile(profileData);
      setMessage({ type: "success", text: "Profile updated successfully!" });
      if (refetchProfile) {
        await refetchProfile();
      }
      // Clear message after 3 seconds
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to update profile. Please try again.";
      setMessage({ type: "error", text: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  // Handle password change
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    // Validate password confirmation
    if (passwordData.password !== passwordData.password_confirmation) {
      setMessage({ type: "error", text: "New passwords do not match." });
      setLoading(false);
      return;
    }

    try {
      await authAPI.changePassword({
        current_password: passwordData.current_password,
        password: passwordData.password,
        password_confirmation: passwordData.password_confirmation,
      });
      setMessage({ type: "success", text: "Password changed successfully!" });
      // Clear password fields
      setPasswordData({
        current_password: "",
        password: "",
        password_confirmation: "",
      });
      // Clear message after 3 seconds
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.response?.data?.errors?.current_password?.[0] ||
        "Failed to change password. Please check your current password.";
      setMessage({ type: "error", text: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="my-account-content account-edit">
      {message.text && (
        <div
          className={`mb_20 p-3 rounded ${
            message.type === "success"
              ? "bg-success text-white"
              : "bg-danger text-white"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="">
        {/* Profile Update Form */}
        <form onSubmit={handleProfileUpdate} className="mb_40">
          <h6 className="mb_20">Account Details</h6>
          <div className="tf-field style-1 mb_15">
            <input
              className="tf-field-input tf-input"
              placeholder=" "
              type="text"
              id="name"
              required
              value={profileData.name}
              onChange={(e) =>
                setProfileData({ ...profileData, name: e.target.value })
              }
            />
            <label className="tf-field-label fw-4 text_black-2" htmlFor="name">
              Name
            </label>
          </div>
          <div className="tf-field style-1 mb_15">
            <input
              className="tf-field-input tf-input"
              placeholder=" "
              type="email"
              autoComplete="email"
              required
              id="email"
              value={profileData.email}
              onChange={(e) =>
                setProfileData({ ...profileData, email: e.target.value })
              }
            />
            <label className="tf-field-label fw-4 text_black-2" htmlFor="email">
              Email
            </label>
          </div>
          <div className="mb_20">
            <button
              type="submit"
              disabled={loading}
              className="tf-btn w-100 radius-3 btn-fill animate-hover-btn justify-content-center"
            >
              {loading ? "Saving..." : "Save Profile Changes"}
            </button>
          </div>
        </form>

        {/* Password Change Form */}
        <form onSubmit={handlePasswordChange} id="form-password-change">
          <h6 className="mb_20">Password Change</h6>
          <div className="tf-field style-1 mb_30">
            <input
              className="tf-field-input tf-input"
              placeholder=" "
              type="password"
              required
              autoComplete="current-password"
              id="current_password"
              value={passwordData.current_password}
              onChange={(e) =>
                setPasswordData({
                  ...passwordData,
                  current_password: e.target.value,
                })
              }
            />
            <label
              className="tf-field-label fw-4 text_black-2"
              htmlFor="current_password"
            >
              Current password
            </label>
          </div>
          <div className="tf-field style-1 mb_30">
            <input
              className="tf-field-input tf-input"
              placeholder=" "
              type="password"
              id="new_password"
              required
              autoComplete="new-password"
              value={passwordData.password}
              onChange={(e) =>
                setPasswordData({
                  ...passwordData,
                  password: e.target.value,
                })
              }
            />
            <label
              className="tf-field-label fw-4 text_black-2"
              htmlFor="new_password"
            >
              New password
            </label>
          </div>
          <div className="tf-field style-1 mb_30">
            <input
              className="tf-field-input tf-input"
              placeholder=" "
              type="password"
              id="confirm_password"
              required
              autoComplete="new-password"
              value={passwordData.password_confirmation}
              onChange={(e) =>
                setPasswordData({
                  ...passwordData,
                  password_confirmation: e.target.value,
                })
              }
            />
            <label
              className="tf-field-label fw-4 text_black-2"
              htmlFor="confirm_password"
            >
              Confirm password
            </label>
          </div>
          <div className="mb_20">
            <button
              type="submit"
              disabled={loading}
              className="tf-btn w-100 radius-3 btn-fill animate-hover-btn justify-content-center"
            >
              {loading ? "Changing..." : "Change Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
