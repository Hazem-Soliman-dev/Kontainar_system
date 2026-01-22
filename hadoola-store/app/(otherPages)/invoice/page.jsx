"use client";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { useTranslation } from "react-i18next";

export default function page() {
  const { t } = useTranslation();
  return (
    <>
      <div className="wrapper-invoice">
        <section className="invoice-section">
          <div className="cus-container2">
            <div className="top">
              <a href="#" className="tf-btn btn-fill animate-hover-btn">
                {t('pages.invoice.print_invoice')}
              </a>
            </div>
            <div className="box-invoice">
              <div className="header">
                <div className="wrap-top">
                  <div className="box-left">
                    <Link href={`/`}>
                      <Image
                        alt="logo"
                        className="logo"
                        src="/images/logo/logo.svg"
                        width="136"
                        height="21"
                      />
                    </Link>
                  </div>
                  <div className="box-right">
                    <div className="d-flex justify-content-between align-items-center flex-wrap">
                      <div className="title">{t('pages.invoice.invoice')}</div>
                      <span className="code-num">0043128641</span>
                    </div>
                  </div>
                </div>
                <div className="wrap-date">
                  <div className="box-left">
                    <label htmlFor="">{t('pages.invoice.invoice_date')}</label>
                    <span className="date">03/10/2024</span>
                  </div>
                  <div className="box-right">
                    <label htmlFor="">{t('pages.invoice.due_date')}</label>
                    <span className="date">03/10/2024</span>
                  </div>
                </div>
                <div className="wrap-info">
                  <div className="box-left">
                    <div className="title">{t('pages.invoice.supplier')}</div>
                    <div className="sub">Jobio LLC</div>
                    <p className="desc">
                      2301 Ravenswood Rd Madison,
                      <br /> WI 53711
                    </p>
                  </div>
                  <div className="box-right">
                    <div className="title">{t('pages.invoice.customer')}</div>
                    <div className="sub">John Doe</div>
                    <p className="desc">
                      329 Queensberry Street, North Melbourne <br /> VIC 3051,
                      Australia.
                    </p>
                  </div>
                </div>
                <div className="wrap-table-invoice">
                  <table className="invoice-table">
                    <thead>
                      <tr className="title">
                        <th>{t('pages.invoice.description')}</th>
                        <th>{t('pages.invoice.price')}</th>
                        <th>{t('pages.invoice.vat')}</th>
                        <th>{t('pages.invoice.total')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="content">
                        <td>Standard Plan</td>
                        <td>$443.00</td>
                        <td>$921.80</td>
                        <td>$9243</td>
                      </tr>
                      <tr className="content">
                        <td>Extra Plan</td>
                        <td>$413.00 </td>
                        <td>$912.80</td>
                        <td>$5943</td>
                      </tr>
                      <tr className="content">
                        <td className="total">{t('pages.invoice.total_due')}</td>
                        <td />
                        <td />
                        <td className="total">$9,750</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="footer">
                <ul className="box-contact">
                  <li>www.Kontainar.com</li>
                  <li>invoice@Kontainar.com</li>
                  <li>(123) 123-456</li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </div>
      {/* Javascript */}
    </>
  );
}
