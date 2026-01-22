"use client";
import React from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";

export default function PaymentConfirmation() {
  const { t } = useTranslation();
  return (
    <section className="flat-spacing-11">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-6">
            <h5 className="fw-5 mb_20">{t('pages.payment.confirmation.page_title')}</h5>
            <div className="tf-page-cart-checkout">
              <div className="d-flex align-items-center justify-content-between mb_15">
                <div className="fs-18">{t('pages.payment.confirmation.date')}</div>
                <p>01/01/2024</p>
              </div>
              <div className="d-flex align-items-center justify-content-between mb_15">
                <div className="fs-18">{t('pages.payment.confirmation.payment_method')}</div>
                <p>Visa</p>
              </div>
              <div className="d-flex align-items-center justify-content-between mb_15">
                <div className="fs-18">{t('pages.payment.confirmation.card_number')}</div>
                <p>**** **** **** 9999</p>
              </div>
              <div className="d-flex align-items-center justify-content-between mb_15">
                <div className="fs-18">{t('pages.payment.confirmation.cardholder_name')}</div>
                <p>Themesflat</p>
              </div>
              <div className="d-flex align-items-center justify-content-between mb_15">
                <div className="fs-18">{t('pages.payment.confirmation.email')}</div>
                <p>info@fashionshop.com</p>
              </div>
              <div className="d-flex align-items-center justify-content-between mb_15">
                <div className="fs-18">{t('pages.payment.confirmation.phone')}</div>
                <p>(212) 555-1234</p>
              </div>
              <div className="d-flex align-items-center justify-content-between mb_24">
                <div className="fs-22 fw-6">{t('pages.payment.confirmation.subtotal')}</div>
                <span className="total-value">$188.00 USD</span>
              </div>
              <div className="d-flex gap-10">
                <Link
                  href={`/checkout`}
                  className="tf-btn w-100 btn-outline animate-hover-btn rounded-0 justify-content-center"
                >
                  <span>{t('pages.payment.confirmation.cancel_payment')}</span>
                </Link>
                <a
                  href="#"
                  className="tf-btn w-100 btn-fill animate-hover-btn radius-3 justify-content-center"
                >
                  <span>{t('pages.payment.confirmation.confirm_payment')}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
