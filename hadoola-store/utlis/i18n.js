import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

const resources = {
  en: {
    translation: {
      home: "Home",
      products: "Products",
      pages: "Pages",
      blog: "Blog",
      buy_now: "Buy Now",
      search: "Search",
      account: "Account",
      wishlist: "Wishlist",
      cart: "Cart",
      compare: "Compare",
      all_categories: "All Categories",
      best_seller: "Best Seller",
      new_arrivals: "New Arrivals",
      on_sale: "On Sale",
      shop_now: "Shop Now",
      subscribe: "Subscribe",
      follow_us: "Follow Us",
      quick_view: "Quick View",
      quick_add: "Quick Add",
      add_to_cart: "Add to Cart",
      add_to_wishlist: "Add to Wishlist",
      add_to_compare: "Add to Compare",
      view_cart: "View Cart",
      checkout: "Checkout",
      login: "Login",
      register: "Register",
      logout: "Logout",
      my_account: "My Account",
      language: "Language",
      english: "English",
      arabic: "Arabic",
      topbar: {
        spring_sale: "Spring Collection Sale",
        summer_sale: "Summer sale discount off 70%",
        wardrobe_refresh: "Discover your perfect bag.",
        shop_now: "Shop now",
      },
      hero: {
        slides: {
          0: {
            heading: "Premium Bags",
            description: "Crafted with excellence for every occasion",
            button: "Shop collection",
          },
          1: {
            heading: "Elegant Accessories",
            description: "Complete your style with our curated collection",
            button: "Shop collection",
          },
          2: {
            heading: "Timeless Quality",
            description: "Designed to last, crafted to impress",
            button: "Shop collection",
          },
        },
      },
      categories: {
        shop_all: "Shop all",
        new_arrivals: "New Arrivals",
        best_sellers: "Best Sellers",
        top_rated: "Top Rated",
        brands_we_love: "Brands We Love",
        trending: "Trending",
        the_reimagined: "The Re-Imagined",
      },
      products: {
        title: "Hadoola's Favorites",
        subtitle: "Premium Quality. Timeless Design. Crafted with Care.",
      },
      testimonials: {
        title: "Happy Clients",
        subtitle: "Hear what they say about us",
        people_talking: "PEOPLE ARE TALKING",
        quote_text:
          "The shipping is always fast and the customer service team is friendly and helpful. I highly recommend this site to anyone looking for affordable clothing.",
        purchase_item: "Purchase item :",
        items: {
          1: {
            heading: "Best Online Fashion Site",
            text: "“ I always find something stylish and affordable on this web fashion site ”",
            metas: "Customer from USA",
            product_title: "Jersey thong body",
          },
          2: {
            heading: "Great Selection and Quality",
            text: "I love the variety of styles and the high-quality clothing on this web fashion site.",
            metas: "Customer from France",
            product_title: "Cotton jersey top",
          },
          3: {
            heading: "Best Customer Service",
            text: "I finally found a web fashion site with stylish and flattering options in my size.",
            metas: "Customer from USA",
            product_title: "Ribbed modal T-shirt",
          },
          4: {
            heading: "Great Selection and Quality",
            text: "I love the variety of styles and the high-quality clothing on this web fashion site.",
            metas: "Customer from Japan",
            product_title: "Customer from Japan",
          },
        },
      },
      brands: {
        title: "Our Brands",
      },
      shopgram: {
        title: "Shop Gram",
        subtitle:
          "Inspire and let yourself be inspired, from one unique fashion to another.",
      },
      features: {
        free_shipping: {
          title: "Free Shipping",
          description: "Free shipping over order $120",
        },
        flexible_payment: {
          title: "Flexible Payment",
          description: "Pay with Multiple Credit Cards",
        },
        day_returns: {
          title: "14 Day Returns",
          description: "Within 30 days for an exchange",
        },
        support: {
          title: "Premium Support",
          description: "Outstanding premium support",
        },
        fast_free_shipping: {
          title: "Fast & free shipping",
          description:
            "Every single order ships for free. No minimums, no tiers, no fine print whatsoever.",
        },
        modular_design: {
          title: "Modular, easy-to-move design",
          description:
            "Our innovative modular design is driven by the belief that furniture should fit this home, and the next one.",
        },
        durable_materials: {
          title: "Durable, premium materials",
          description:
            "We use materials like sustainably-forested wood, strengthened steel hardware, and top-grain Italian leather.",
        },
        risk_free_trial: {
          title: "100-days risk-free trial",
        },
        warranty: {
          title: "Free 4-years warranty",
        },
        huge_selection: {
          title: "Huge Selection",
          description:
            "With over 1,600 fun sock styles, our sock selection is unmatched!",
        },
        perfect_gift: {
          title: "Perfect Gift",
          description:
            "Every order arrives wrapped in a cute friendly mailer to look like a present",
        },
        pay_your_way: {
          title: "Pay Your Way",
          description:
            "We accept all major credit cards and offer installments through Shop Pay.",
        },
        high_quality_materials: {
          title: "High-Quality Materials",
          description:
            "Crafted with precision and excellence, our activewear is meticulously engineered using premium materials to ensure unmatched comfort and durability.",
        },
        laconic_design: {
          title: "Laconic Design",
          description:
            "Simplicity refined. Our activewear embodies the essence of minimalistic design, delivering effortless style that speaks volumes.",
        },
        various_sizes: {
          title: "Various Sizes",
          description:
            "Designed for every body and anyone, our activewear embraces diversity with a wide range of sizes and shapes, celebrating the beauty of individuality.",
        },
      },
      footer: {
        logo_text: "Hadoola",
        address:
          "Address: 1234 Fashion Street, Suite 567, <br /> New York, NY 10001",
        email: "Email:",
        phone: "Phone:",
        get_direction: "Get direction",
        help: "Help",
        about_us: "About us",
        useful_links: "Useful Links",
        find_us: "Find us",
        find_location: "Find a location nearest you.",
        follow_us: "Follow us",
        sign_up: "Sign Up for Email",
        sign_up_desc:
          "Sign up to get first dibs on new arrivals, sales, exclusive content, events and more!",
        subscribe: "Subscribe",
        rights_reserved: "© {{year}} Hadoola. All Rights Reserved",
        links: {
          "Privacy Policy": "Privacy Policy",
          "Returns + Exchanges": "Returns + Exchanges",
          Shipping: "Shipping",
          "Terms & Conditions": "Terms & Conditions",
          "FAQ's": "FAQ's",
          Compare: "Compare",
          "My Wishlist": "My Wishlist",
          "Our Story": "Our Story",
          "Visit Our Store": "Visit Our Store",
          "See Our Stores": "See Our Stores",
          "Contact Us": "Contact Us",
          "About Us": "About Us",
          Account: "Account",
        },
      },
      nav: {
        home: "Home",
        products: "Products",
        blog: "Blog",
      },
      header: {
        search: "Search",
        account: "Account",
        wishlist: "Wishlist",
        cart: "Cart",
        logo_text: "Hadoola",
      },
      modal: {
        login: {
          title: "Log in",
          email: "Email *",
          password: "Password *",
          forgot_password: "Forgot your password?",
          submit: "Log in",
          new_customer: "New customer? Create your account",
        },
        register: {
          title: "Register",
          first_name: "First name",
          last_name: "Last name",
          email: "Email *",
          password: "Password *",
          submit: "Register",
          already_have_account: "Already have an account?",
        },
        search: {
          title: "Search our site",
          placeholder: "Search",
          quick_link: "Quick link",
          need_inspiration: "Need some inspiration?",
          quick_links: {
            fashion: "Fashion",
            men: "Men",
            women: "Women",
            accessories: "Accessories",
          },
        },
        cart: {
          title: "Shopping cart",
          buy_more:
            'Buy <span class="price fw-6">{{amount}}</span> more to enjoy <span class="fw-6">Free Shipping</span>',
          view_cart: "View cart",
          checkout: "Checkout",
          continue_shopping: "Continue shopping",
          empty: "Your cart is empty",
        },
        reset_password: {
          title: "Reset your password",
          description: "We will send you an email to reset your password",
          email: "Email *",
          cancel: "Cancel",
          submit: "Reset password",
        },
        sidebar: {
          title: "SIDEBAR PRODUCT",
          shipping_delivery: "Shipping & Delivery",
          free_shipping: "Free shipping",
          free_shipping_desc: "Free iconbox for all US order",
        },
        compare: {
          title: "Compare Products",
          compare_button: "Compare",
          clear_all: "Clear All",
        },
      },
      cart: {
        title: "Shopping Cart",
        product: "Product",
        price: "Price",
        quantity: "Quantity",
        total: "Total",
        remove: "Remove",
        limited_products: "These products are limited, checkout within",
        empty: "Your shop cart is empty",
        explore_products: "Explore Products!",
        add_note: "Add Order Note",
        note_placeholder: "How can we help you?",
        estimate_shipping: "Estimate Shipping",
        country: "Country",
        town_city: "Town/City",
        address: "Address",
        phone: "Phone Number",
        email: "Email",
        order_notes: "Order notes (optional)",
        buy_more_shipping:
          'Buy <span class="price fw-6">{{amount}}</span> more to enjoy <span class="fw-6">Free Shipping</span>',
        subtotal: "Subtotal",
        shipping: "shipping",
        you_may_also_like: "You may also like",
        gift_wrap_question: "Do you want a gift wrap?",
        only: "Only",
        add_gift_wrap: "Add a gift wrap",
        zip_code: "Zip code",
        estimate: "Estimate",
        taxes_shipping_calculated:
          'Taxes and <a href="#">shipping</a> calculated at checkout',
        i_agree_with: "I agree with the",
        guarantee_safe_checkout: "Guarantee Safe Checkout",
        proceed_checkout: "Proceed to checkout",
        shipping: "Shipping",
        total: "Total",
        proceed_checkout: "Proceed to checkout",
        continue_shopping: "Continue shopping",
      },
      checkout: {
        title: "Check Out",
        billing_details: "Billing details",
        first_name: "First Name",
        last_name: "Last Name",
        country_region: "Country/Region",
        town_city: "Town/City",
        address: "Address",
        phone: "Phone Number",
        email: "Email",
        order_notes: "Order notes (optional)",
        your_order: "Your order",
        subtotal: "Subtotal",
        shipping: "Shipping",
        total: "Total",
        place_order: "Place order",
        empty: "Your shop cart is empty",
        explore_products: "Explore Products!",
      },
      error: {
        404: {
          title: "Oops...That link is broken.",
          description:
            "Sorry for the inconvenience. Go to our homepage to check out our latest collections.",
          go_home: "Go to Home",
        },
      },
      auth: {
        login: {
          title: "Log in",
          email: "Email *",
          password: "Password *",
          forgot_password: "Forgot your password?",
          submit: "Log in",
          reset_password: "Reset password",
          reset_description: "We will send you an email to reset your password",
          cancel: "Cancel",
          new_customer: "New customer? Create your account",
          new_customer_title: "I'm new here",
          new_customer_desc:
            "Sign up for early Sale access plus tailored new arrivals, trends and promotions. To opt out, click unsubscribe in our emails.",
        },
        register: {
          title: "Register",
          first_name: "First name",
          last_name: "Last name",
          email: "Email *",
          password: "Password *",
          submit: "Register",
          already_have_account: "Already have an account?",
        },
      },
      pages: {
        about: {
          title: "About Us",
          hero: {
            text: "Empowering women to achieve fitness goals with style",
          },
          flat_title: {
            title: "We are Kontainar",
            subtitle:
              "Welcome to our classic women's clothing store, where we believe that timeless style never goes out of fashion. Our collection features classic pieces that are both stylish and versatile, perfect for building a wardrobe that will last for years.",
          },
          established: {
            title: "Established - 1995",
            text: "Kontainar was founded in 1995 by Jane Smith, a fashion lover with a passion for timeless style. Jane had always been drawn to classic pieces that could be worn season after season, and she believed that there was a gap in the market for a store that focused solely on classic women's clothing. She opened the first store in a small town in New England, where it quickly became a local favorite.",
          },
          mission: {
            title: "Our mission",
            text: "Our mission is to empower people through sustainable fashion. We want everyone to look and feel good, while also doing our part to help the environment.We believe that fashion should be stylish, affordable and accessible to everyone. Body positivity and inclusivity are values that are at the heart of our brand.",
          },
          features: {
            title: "Quality is our priority",
            subtitle1:
              "Our talented stylists have put together outfits that are perfect for the season.",
            subtitle2:
              "They've variety of ways to inspire your next fashion-forward look.",
            items: {
              0: {
                title: "High-Quality Materials",
                description:
                  "Crafted with precision and excellence, our activewear is meticulously engineered using premium materials to ensure unmatched comfort and durability.",
              },
              1: {
                title: "Laconic Design",
                description:
                  "Simplicity refined. Our activewear embodies the essence of minimalistic design, delivering effortless style that speaks volumes.",
              },
              2: {
                title: "Various Sizes",
                description:
                  "Designed for every body and anyone, our activewear embraces diversity with a wide range of sizes and shapes, celebrating the beauty of individuality.",
              },
              3: {
                title: "Laconic Design",
                description:
                  "Simplicity refined. Our activewear embodies the essence of minimalistic design, delivering effortless style that speaks volumes.",
              },
            },
          },
          testimonials: {
            title: "Our customer's reviews",
            subtitle: "Hear what they say about us",
            items: {
              0: {
                text: "I have been shopping with this web fashion site for over a year now and I can confidently say it is the best online fashion site out there. The shipping is always fast and the customer service team is friendly and helpful. I highly recommend this site to anyone looking for affordable clothing.",
                authorName: "Robert Smith",
              },
              1: {
                text: "I have been shopping with this web fashion site for over a year now and I can confidently say it is the best online fashion site out there. The shipping is always fast and the customer service team is friendly and helpful. I highly recommend this site to anyone looking for affordable clothing.",
                authorName: "Jenifer Unix",
              },
            },
          },
          shopgram: {
            title: "Shop Gram",
            subtitle:
              "Inspire and let yourself be inspired, from one unique fashion to another.",
          },
        },
        contact: {
          title: "Contact Us",
          page_title: "Contact Us",
          visit_store: "Visit Our Store",
          address: "Address",
          phone: "Phone",
          email: "Email",
          open_time: "Open Time",
          open_time_desc: "Our store has re-opened for shopping,",
          open_time_hours: "exchange Every day 11am to 7pm",
          get_in_touch: "Get in Touch",
          get_in_touch_desc:
            "If you've got great products your making or looking to work with us then drop us a line.",
          name: "Name *",
          email_placeholder: "Email *",
          message: "Message",
          send: "Send",
          message_sent: "Message has been sent successfully.",
          message_error: "Something went wrong",
        },
        privacy: {
          title: "Privacy Policy",
          heading: "The Company Private Limited Policy",
          paragraph1:
            'The Company Private Limited and each of their respective subsidiary, parent and affiliated companies is deemed to operate this Website ("we" or "us") recognizes that you care how information about you is used and shared. We have created this Privacy Policy to inform you what information we collect on the Website, how we use your information and the choices you have about the way your information is collected and used. Please read this Privacy Policy carefully. Your use of the Website indicates that you have read and accepted our privacy practices, as outlined in this Privacy Policy.',
          paragraph2:
            "Please be advised that the practices described in this Privacy Policy apply to information gathered by us or our subsidiaries, affiliates or agents: (i) through this Website, (ii) where applicable, through our Customer Service Department in connection with this Website, (iii) through information provided to us in our free standing retail stores, and (iv) through information provided to us in conjunction with marketing promotions and sweepstakes.",
          paragraph3:
            "We are not responsible for the content or privacy practices on any websites.",
          paragraph4:
            'We reserve the right, in our sole discretion, to modify, update, add to, discontinue, remove or otherwise change any portion of this Privacy Policy, in whole or in part, at any time. When we amend this Privacy Policy, we will revise the "last updated" date located at the top of this Privacy Policy.',
          paragraph5:
            "If you provide information to us or access or use the Website in any way after this Privacy Policy has been changed, you will be deemed to have unconditionally consented and agreed to such changes. The most current version of this Privacy Policy will be available on the Website and will supersede all previous versions of this Privacy Policy.",
          paragraph6:
            "If you have any questions regarding this Privacy Policy, you should contact our Customer Service Department by email at marketing@company.com",
        },
        terms: {
          title: "Terms & Conditions",
          section1: {
            title: "These Terms and Conditions May Change",
            content:
              "We reserve the right to update or modify these terms and conditions at any time without prior notice. Your use of shop.company.com and shop.beetle.com.sg following any such change constitutes your agreement to follow and be bound by the terms and conditions as changed. For this reason, we encourage you to review these terms and conditions whenever you use this website.",
          },
          section2: {
            title: "Limitations of Liability",
            content1:
              "The Company Pte Ltd shall not assume any responsibility, and shall not be liable for, any damages to, or viruses that may infect, your computer, telecommunication equipment, or other property caused by or arising from your access to, use of, or browsing this website or your downloading of any materials, from this website. IN NO EVENT WILL THE COMPANY PRIVATE LIMITED NOR THEIR RESPECTIVE OFFICERS, DIRECTORS, EMPLOYEES, SHAREHOLDERS, AFFILIATES, AGENTS, SUCCESSORS, ASSIGNS, RETAIL PARTNERS NOR ANY PARTY INVOLVED IN THE CREATION, PRODUCTION OR TRANSMISSION OF THIS WEB SITE BE LIABLE TO ANY PARTY FOR ANY INDIRECT, SPECIAL, PUNITIVE, INCIDENTAL OR CONSEQUENTIAL DAMAGES (INCLUDING, WITHOUT LIMITATION, THOSE RESULTING FROM LOST PROFITS, LOST DATA OR BUSINESS INTERRUPTION) ARISING OUT OF THE USE, INABILITY TO USE, OR THE RESULTS OF USE OF THIS WEB SITE, ANY WEB SITES LINKED TO THIS WEB SITE, OR THE MATERIALS, INFORMATION OR SERVICES CONTAINED AT ANY OR ALL SUCH SITES, WHETHER BASED ON WARRANTY, CONTRACT, TORT OR ANY OTHER LEGAL THEORY AND WHETHER OR NOT ADVISED OF THE POSSIBILITY OF SUCH DAMAGES. THE FOREGOING LIMITATIONS OF LIABILITY DO NOT APPLY TO THE EXTENT PROHIBITED BY LAW. PLEASE REFER TO YOUR LOCAL LAWS FOR ANY SUCH PROHIBITIONS.",
            content2:
              "IN THE EVENT OF ANY PROBLEM WITH THIS WEBSITE OR ANY CONTENT, YOU AGREE THAT YOUR SOLE REMEDY IS TO CEASE USING THIS WEBSITE. IN THE EVENT OF ANY PROBLEM WITH THE PRODUCTS OR SERVICES THAT YOU HAVE PURCHASED ON OR THROUGH THIS WEB SITE, YOU AGREE THAT YOUR REMEDY, IF ANY, IS FROM THE MANUFACTURER OF SUCH PRODUCTS OR SUPPLIER OF SUCH SERVICES, IN ACCORDANCE WITH SUCH MANUFACTURER'S OR SUPPLIER'S WARRANTY, OR TO SEEK A RETURN AND REFUND FOR SUCH PRODUCT OR SERVICES IN ACCORDANCE WITH THE RETURNS AND REFUNDS POLICIES POSTED ON THIS WEB SITE. This site may include inaccuracies, mistakes or typographical errors. CharlesKeith.com does not warrant that the content will be uninterrupted or error free.",
          },
          section3: {
            title: "Copyright and Trademark",
            content:
              "Unless otherwise indicated, material on this website, including but not limited to texts, images, illustrations, software, audio clips, video clips, animation files, is subject to the copyright and trademark rights of The Company Private Limited. Consequently, the material on this website may not be copied, reproduced, modified, posted, transmitted, distributed, in whole or in part in any form whatsoever, without the prior written consent of The Company Private Limited. All rights reserved.",
          },
          section4: {
            title: "Products, Content and Specifications",
            content:
              "All features, content, specifications, products and prices of products and services described or depicted on this website are subject to change at any time without notice. Certain weights, measures and similar descriptions are approximate and are provided for convenience purposes only. We make all reasonable efforts to accurately display the attributes of our products, including the applicable colors; however, the actual color you see will depend on your computer system and we cannot guarantee that your computer will accurately display such colors. The inclusion of any products or services in this website at a particular time does not imply or warrant that these products or services will be available at any time. It is your responsibility to ascertain and obey all applicable local, state and international laws in regard to the possession, use and sale of any item purchased from this website. By placing an order, you represent that the products ordered will be used only in a lawful manner.",
          },
          section5: {
            title: "Shipping Limitations",
            content:
              "When an order is placed, it will be shipped to an address designated by the purchaser as long as that shipping address is compliant with the shipping restrictions contained on this website. All purchases from this website are made pursuant to a shipment contract. As a result, risk of loss and title for items purchased from this website pass to you upon delivery of the items to the carrier. You are responsible for filing any claims with carriers for damaged and/or lost shipments.",
          },
          section6: {
            title: "Duties and Taxes",
            content:
              "You are responsible for duties and taxes outside Singapore. All items entering a foreign country are subject to customs inspection and assessment of the duties and taxes in accordance with that country's national laws.",
          },
          section7: {
            title: "Your Account",
            content:
              "You are responsible for maintaining the confidentiality of your account and password information, and you agree to accept responsibility for all activities that occur under your account and password. This website and The Company Pte Ltd reserves the right to refuse service, terminate accounts remove or edit content or cancel orders.By placing an order, you warrant that you are over 18 years of age, and that you are providing shop.company.com or shop.beetle.com.sg with accurate, truthful information and that you have the authority to place the order.",
          },
          section8: {
            title: "Exchange and Refund Policy (Singapore Outlets Only)",
            content:
              "New, unused full-price merchandise purchased at store retail store may be exchange at any boutique with an original receipt within 7 days of purchase. After 7 days, the merchandise may not be exchanged.We offer a no-refund policy on all merchandises, however, for merchandise qualifying for an exchange, item may be exchange for store credits which may be used at our Singapore outlets only.Merchandise on sale may not be exchanged or returned. All merchandise must be returned in sellable condition, otherwise, an exchange would not be allowed.We reserve the right to reject any form of exchange without the original receipt.",
          },
          section9: {
            title: "Exchange and Refund Policy (Online Shop)",
            subtitle: "Electronic Communications",
            content1:
              "When you visit this website and/or send email to us, you consent to receive electronic communications from us. You agree that all agreements, notices, disclosures and other communications that we sent you electronically satisfy any legal requirement that such communications be in writing",
            content2:
              'Exclusions of Warranties. The Company Private Limited makes no representative or warranty regarding the good working order or condition of this website, its suitability for use, or that its use will be uninterrupted or error-free. All information or material provided in this website to you "as is" and without warranties of any kind, expressed or implied, including without limitation, warranties or conditions of merchantability, fitness, quality, durability or suitability for any particular purpose, or non-infringement.',
          },
        },
        shipping: {
          title: "Shipping & Delivery",
          delivery: "Delivery",
          delivery_desc1: "All orders shipped with UPS Express.",
          delivery_desc2: "Always free shipping for orders over US $250.",
          delivery_desc3: "All orders are shipped with a UPS tracking number.",
          returns: "Returns",
          returns_desc1:
            "Items returned within 14 days of their original shipment date in same as new condition will be eligible for a full refund or store credit.",
          returns_desc2:
            "Refunds will be charged back to the original form of payment used for purchase.",
          returns_desc3:
            "Customer is responsible for shipping charges when making returns and shipping/handling fees of original purchase is non-refundable.",
          returns_desc4: "All sale items are final purchases.",
          help: "Help",
          help_desc:
            "Give us a shout if you have any other questions and/or concerns.",
          email: "Email:",
          phone: "Phone:",
        },
        delivery_return: {
          title: "Delivery Return",
        },
        faq: {
          title: "FAQ",
          faq_01: "FAQ 01",
          faq_02: "FAQ 02",
          have_question: "Have a question",
          have_question_desc1:
            "If you have an issue or question that requires immediate assistance, you can click the button below to chat live with a Customer Service representative.",
          have_question_desc2:
            "Please allow 06 - 12 business days from the time your package arrives back to us for a refund to be issued.",
          contact_us: "Contact us",
          live_chat: "Live chat",
          shopping_information: "Shopping Information",
          payment_information: "Payment Information",
          order_returns: "Order Returns",
          shopping: {
            items: {
              0: {
                title:
                  "Pellentesque habitant morbi tristique senectus et netus?",
                content:
                  "The perfect way to enjoy brewing tea on low hanging fruit to identify. Duis autem vel eum iriure dolor in hendrerit vulputate velit esse molestie consequat, vel illum dolore eu feugiat nulla facilisis. For me, the most important part of improving at photography has been sharing it. Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
              },
              1: {
                title: "How much is shipping and how long will it take?",
                content:
                  "The perfect way to enjoy brewing tea on low hanging fruit to identify. Duis autem vel eum iriure dolor in hendrerit vulputate velit esse molestie consequat, vel illum dolore eu feugiat nulla facilisis. For me, the most important part of improving at photography has been sharing it. Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
              },
              2: {
                title: "How long will it take to get my package?",
                content:
                  "The perfect way to enjoy brewing tea on low hanging fruit to identify. Duis autem vel eum iriure dolor in hendrerit vulputate velit esse molestie consequat, vel illum dolore eu feugiat nulla facilisis. For me, the most important part of improving at photography has been sharing it. Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
              },
              3: {
                title:
                  "Branding is simply a more efficient way to sell things?",
                content:
                  "The perfect way to enjoy brewing tea on low hanging fruit to identify. Duis autem vel eum iriure dolor in hendrerit vulputate velit esse molestie consequat, vel illum dolore eu feugiat nulla facilisis. For me, the most important part of improving at photography has been sharing it. Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
              },
            },
          },
          payment: {
            items: {
              0: {
                title: "What payment methods do you accept?",
                content:
                  "We accept all major credit cards including Visa, MasterCard, American Express, and Discover. We also accept PayPal and other secure payment methods. All transactions are processed securely through our encrypted payment gateway.",
              },
              1: {
                title: "Is it safe to use my credit card on your website?",
                content:
                  "Yes, absolutely. We use industry-standard SSL encryption to protect your payment information. Your credit card details are never stored on our servers and are processed securely through our payment gateway partners.",
              },
              2: {
                title: "Do you offer payment plans or installments?",
                content:
                  "Yes, we offer flexible payment options including buy now, pay later services and installment plans through our payment partners. Check out our payment options at checkout to see what's available for your order.",
              },
              3: {
                title: "What should I do if my payment is declined?",
                content:
                  "If your payment is declined, please check that your billing address matches the address on file with your bank or credit card company. You can also try a different payment method or contact your bank to ensure there are no restrictions on your card.",
              },
            },
          },
          returns: {
            items: {
              0: {
                title: "What is your return policy?",
                content:
                  "We offer a 30-day return policy on most items. Items must be returned in their original condition with tags attached. Some items like sale items, personalized products, or intimate apparel may have different return policies. Please check the product page for specific return information.",
              },
              1: {
                title: "How do I return an item?",
                content:
                  "To return an item, please log into your account and go to your order history. Select the item you want to return and follow the return instructions. You'll receive a return label that you can print and attach to your package. Drop it off at any authorized shipping location.",
              },
              2: {
                title: "How long does it take to process a refund?",
                content:
                  "Once we receive your returned item, we'll process your refund within 5-7 business days. The refund will be issued to the original payment method used for the purchase. Please allow additional time for your bank or credit card company to process the refund.",
              },
              3: {
                title: "Can I exchange an item instead of returning it?",
                content:
                  "Yes, you can exchange items for a different size or color if available. Simply select the exchange option when processing your return. If the item you want is not available, we'll process a refund and you can place a new order for the item you want.",
              },
            },
          },
        },
        store: {
          title: "Our Store",
          store_locations: "Store locations",
          get_directions: "Get Directions",
          store_paris: "Kontainar Paris",
          store_london: "Kontainar London",
          store_dubai: "Kontainar Dubai",
          address_label: "Address",
          phone_label: "Phone",
          email_label: "Email",
          open_time_label: "Open Time",
          open_time_desc: "Our store has re-opened for shopping,",
          open_time_hours: "exchange Every day 11am to 7pm",
        },
        timeline: {
          title: "Timeline",
        },
        wishlist: {
          title: "Wishlist",
          your_wishlist: "Your wishlist",
          empty: "Your wishlist is empty",
          explore_products: "Explore Products!",
        },
        compare: {
          title: "Compare",
          compare_products: "Compare Products",
          remove: "Remove",
          quick_view: "QUICK VIEW",
          quick_add: "QUICK ADD",
          availability: "Availability",
          in_stock: "In Stock",
          out_of_stock: "Out of Stock",
          vendor: "Vendor",
          color: "Color",
          empty: "No products to compare. Add some products to compare them!",
          explore_products: "Explore Products!",
          vendor_name: "Kontainar",
          color_values: "Grey, Pink, Light Pink, White",
        },
        brands: {
          title: "Brands",
        },
        payment: {
          confirmation: {
            title: "Payment Confirmation",
            page_title: "Payment confirmation",
            date: "Date",
            payment_method: "Payment method",
            card_number: "Card number",
            cardholder_name: "Cardholder name",
            email: "Email",
            phone: "Phone",
            subtotal: "Subtotal",
            cancel_payment: "Cancel Payment",
            confirm_payment: "Confirm Payment",
          },
          failure: {
            title: "Payment Failure",
            page_title: "Payment Failure",
            description:
              "Hey there. We tried to charge your card but, something went wrong. Please update your payment method below to continue",
            update_payment: "Update Payment Method",
            have_question: "Have a question?",
            contact_support: "Contact Support",
          },
        },
        invoice: {
          title: "Invoice",
          print_invoice: "Print this invoice",
          invoice: "Invoice #",
          invoice_date: "Invoice date:",
          due_date: "Due date:",
          supplier: "Supplier",
          customer: "Customer",
          description: "Description",
          price: "Price",
          vat: "VAT (20%)",
          total: "Total",
          total_due: "Total Due",
        },
      },
      dashboard: {
        my_account: "My Account",
        dashboard: "Dashboard",
        orders: "Orders",
        my_orders: "My Orders",
        order: "Order",
        date: "Date",
        status: "Status",
        total: "Total",
        actions: "Actions",
        view: "View",
        on_hold: "On hold",
        order_details: "Order Details",
        edit_account: "Edit Account",
        my_account_edit: "My Account Edit",
        my_account_address: "My Account Address",
        my_account_wishlist: "My Account Wishlist",
        account_details: "Account Details",
        addresses: "Addresses",
        wishlist: "Wishlist",
        logout: "Logout",
        hello: "Hello",
        from_dashboard: "From your account dashboard you can view your",
        recent_orders: "recent orders",
        manage: "manage your",
        shipping_billing: "shipping and billing addresses",
        and: "and",
        edit_password: "edit your password and account details",
      },
      sidebar: {
        shop: {
          filters: "Filters",
          categories: "Categories",
          price: "Price",
          size: "Size",
          color: "Color",
          brand: "Brand",
          availability: "Availability",
          available: "Available",
          out_of_stock: "Out of Stock",
          clear_filter: "Clear Filter",
        },
        blog: {
          categories: "Blog categories",
          recent_post: "Recent Post",
          tags: "Blog tags",
          instagram: "Instagram",
        },
      },
      product_card: {
        sold_out: "Sold out",
        quick_add: "Quick Add",
        add_to_wishlist: "Add to Wishlist",
        already_wishlisted: "Already Wishlisted",
        add_to_compare: "Add to Compare",
        already_compared: "Already Compared",
        quick_view: "Quick View",
        add_to_cart: "Add to Cart",
        view_cart: "View Cart",
        already_added: "Already Added",
      },
      product_detail: {
        color: "Color:",
        size: "Size:",
        quantity: "Quantity:",
        people_viewing: "People are viewing this right now",
        hurry_up: "HURRY UP! SALE ENDS IN:",
        off: "% OFF",
        in_stock: "In Stock",
        out_of_stock: "Out of Stock",
        sku: "SKU:",
        vendor: "Vendor:",
        best_seller: "Best seller",
        selling_fast: "Selling fast! 56 people have this in their carts.",
        percent_off: "% OFF",
        buy_with: "Buy with",
        more_payment_options: "More payment options",
        find_your_size: "Find your size",
        categories: "Categories:",
        tags: "Tags:",
        share: "Share:",
        description: "Description",
        additional_info: "Additional Information",
        reviews: "Reviews",
        compare_color: "Compare color",
        ask_question: "Ask a question",
        delivery_return: "Delivery & Return",
        share_text: "Share",
        estimate_delivery_times: "Estimate delivery times:",
        international: "International",
        united_states: "United States",
        return_within: "Return within",
        days: "days",
        of_purchase: "of purchase. Duties & taxes are non-refundable.",
        guarantee_safe_checkout: "Guarantee Safe Checkout",
      },
      newsletter: {
        title: "Sign Up for Email",
        description:
          "Sign up to get first dibs on new arrivals, sales, exclusive content, events and more!",
        placeholder: "Enter your email....",
        subscribe: "Subscribe",
        success: "You have successfully subscribed.",
        error: "Something went wrong",
        dont_miss_out: "Don't miss out",
        early_bird:
          "Be the first one to get the new product at early bird prices.",
        email_required: "Email *",
        keep_updated: "Keep me updated",
        not_interested: "Not interested",
      },
      blog: {
        by: "by",
        on: "on",
        share: "Share",
        related_posts: "Related Posts",
        comments: "Comments",
        leave_comment: "Leave a comment",
        comment_placeholder: "Your comment",
        post_comment: "Post Comment",
      },
      shop: {
        new_arrival: "New Arrival",
        new_arrival_desc: "Shop through our latest selection of Fashion",
        sort_by: "Sort by:",
        show: "Show:",
        filter: "Filter",
        clear_all: "Clear All",
        clear_filter: "Clear Filter",
        results: "results",
        no_products: "No products found",
        product_categories: "Product categories",
        availability: "Availability",
        available: "Available",
        out_of_stock: "Out of Stock",
        price: "Price",
        price_label: "Price :",
        brand: "Brand",
        color: "Color",
        size: "Size",
        sort_default: "Default",
        sort_az: "Alphabetically, A-Z",
        sort_za: "Alphabetically, Z-A",
        sort_price_low: "Price, low to high",
        sort_price_high: "Price, high to low",
        pages: {
          shop_men: "Shop men",
          shop_men_desc: "Shop through our latest selection of Fashion",
          shop_women: "Shop Women",
          shop_women_desc: "Shop through our latest selection of Fashion",
        },
      },
      blog: {
        grid_title: "Blog Grid",
        home: "Home",
        fashion: "Fashion",
        filter: "Filter",
        posts_found: "post(s) found",
        read_more: "Read more",
        no_posts_found: "No blog posts found matching your filters.",
        sorting: {
          default: "Default",
          alphabetically_az: "Alphabetically, A-Z",
          alphabetically_za: "Alphabetically, Z-A",
          latest: "Latest",
          oldest: "Oldest",
        },
        filter_clear: "Clear Filter",
        filter_categories: "Categories",
        pages: {
          blog_list: "Blog List",
          blog_sidebar_left: "Blog Sidebar Left",
          blog_sidebar_right: "Blog Sidebar Right",
          blog_detail: "Blog Detail",
          fashion: "Fashion",
        },
      },
      not_found: {
        title: "Oops...That link is broken.",
        description:
          "Sorry for the inconvenience. Go to our homepage to check out our latest collections.",
        go_home: "Go to Home",
      },
      home_men: {
        countdown: {
          title: "One-Time Only",
          description:
            "Special Offers You Can't Miss: These deals won't last forever!",
          shop_now: "Shop now",
        },
        banner: {
          subheading: "GET YOUR FASHION FIX HERE",
          heading: "Spring Collections",
          description:
            "Shop our luxury silk button-up blouses made with ultra-soft, washable silk.",
          shop_collection: "Shop Collection",
        },
        marquee: {
          klarna: "BUY NOW, PAY LATER WITH KLARNA",
          free_delivery: "FREE UK DELIVERY AND RETURNS ON ALL ORDERS",
        },
        blogs: {
          title: "Blogs post",
          read_more: "Read more",
        },
        collection_banner: {
          subheading: "GET YOUR FASHION FIX HERE",
          heading: "60% Discount",
          description:
            "Shop our luxury silk button-up blouses made with ultra-soft, washable silk.",
          hurry_up: "Hungry up !",
          deals_end: "Deals end in :",
          shop_collection: "Shop Collection",
        },
      },
      home_accessories: {
        categories: {
          title: "Shop by category",
        },
        collections: {
          shop_collection: "Shop Collection",
        },
        products: {
          hot_deals: "Hot Deals",
          loading: "Loading...",
          error: "Failed to load products",
        },
        products2: {
          best_seller: "Best Seller",
        },
        shopgram: {
          title: "Shop Gram",
          subtitle:
            "Inspire and let yourself be inspired, from one unique fashion to another.",
        },
      },
    },
  },
  ar: {
    translation: {
      home: "الرئيسية",
      products: "المنتجات",
      pages: "الصفحات",
      blog: "المدونة",
      buy_now: "اشتري الآن",
      search: "بحث",
      account: "حسابي",
      wishlist: "المفضلة",
      cart: "عربة التسوق",
      compare: "مقارنة",
      all_categories: "جميع الفئات",
      best_seller: "الأكثر مبيعاً",
      new_arrivals: "وصل حديثاً",
      on_sale: "تخفيضات",
      shop_now: "تسوق الآن",
      subscribe: "اشترك",
      follow_us: "تابعنا",
      quick_view: "نظرة سريعة",
      quick_add: "إضافة سريعة",
      add_to_cart: "أضف إلى السلة",
      add_to_wishlist: "أضف إلى المفضلة",
      add_to_compare: "أضف للمقارنة",
      view_cart: "عرض السلة",
      checkout: "إتمام الشراء",
      login: "تسجيل الدخول",
      register: "تسجيل جديد",
      logout: "تسجيل الخروج",
      my_account: "حسابي",
      language: "اللغة",
      english: "الإنجليزية",
      arabic: "العربية",
      topbar: {
        spring_sale: "تخفيضات مجموعة الربيع",
        summer_sale: "خصم تخفيضات الصيف 70%",
        wardrobe_refresh: "اكتشف حقيبتك المثالية.",
        shop_now: "تسوق الآن",
      },
      hero: {
        slides: {
          0: {
            heading: "حقائب فاخرة",
            description: "مصنوعة بتميز لكل مناسبة",
            button: "تسوق المجموعة",
          },
          1: {
            heading: "إكسسوارات أنيقة",
            description: "أكمل أناقتك بمجموعتنا المنتقاة",
            button: "تسوق المجموعة",
          },
          2: {
            heading: "جودة خالدة",
            description: "مصممة لتدوم، مصنوعة لتبهر",
            button: "تسوق المجموعة",
          },
        },
      },
      categories: {
        shop_all: "تسوق الكل",
        new_arrivals: "وصل حديثاً",
        best_sellers: "الأكثر مبيعاً",
        top_rated: "الأعلى تقييماً",
        brands_we_love: "ماركات نحبها",
        trending: "رائج",
        the_reimagined: "إعادة التصور",
        clothing: "ملابس",
        sneaker: "أحذية رياضية",
        accessories: "إكسسوارات",
        flower_cases: "حافظات زهور",
        mountain_cases: "حافظات جبلية",
        animal_cases: "حافظات حيوانات",
        clear_cases: "حافظات شفافة",
        valentines_day_gift: "هدية عيد الحب",
        birthdays: "أعياد الميلاد",
        baby_showers: "حفلات استقبال المولود",
        personalized_gifts: "هدايا شخصية",
        baby_clothing: "ملابس أطفال",
        baby_toys: "ألعاب أطفال",
        car_seats: "مقاعد سيارات",
        strollers: "عربات أطفال",
        baby_health: "صحة الطفل",
        all_plants: "كل النباتات",
        pet_friendly_plants: "نباتات صديقة للحيوانات الأليفة",
        for_beginners: "للمبتدئين",
        flowering_plants: "نباتات مزهرة",
        decor_planters: "أحواض ديكور",
        off_road: "الطرق الوعرة",
      },
      products: {
        title: "مفضلات هدولة",
        subtitle: "جودة فاخرة. تصميم خالد. مصنوعة بعناية.",
      },
      testimonials: {
        title: "عملاء سعداء",
        subtitle: "استمع إلى ما يقولونه عنا",
        people_talking: "الناس يتحدثون",
        quote_text:
          "الشحن دائماً سريع وفريق خدمة العملاء ودود ومفيد. أنصح بشدة بهذا الموقع لأي شخص يبحث عن ملابس بأسعار معقولة.",
        purchase_item: "عنصر الشراء:",
        items: {
          1: {
            heading: "أفضل موقع أزياء على الإنترنت",
            text: "أجد دائماً شيئاً أنيقاً وبأسعار معقولة على هذا الموقع الإلكتروني للأزياء",
            metas: "عميل من الولايات المتحدة",
            product_title: "جيرسي ثونغ بودي",
          },
          2: {
            heading: "اختيار رائع وجودة عالية",
            text: "أحب تنوع الأنماط والملابس عالية الجودة على هذا الموقع الإلكتروني للأزياء.",
            metas: "عميل من فرنسا",
            product_title: "قميص جيرسي قطني",
          },
          3: {
            heading: "أفضل خدمة عملاء",
            text: "وجدت أخيراً موقع أزياء إلكتروني بخيارات أنيقة ومشجعة بمقاسي.",
            metas: "عميل من الولايات المتحدة",
            product_title: "قميص مودال مضلع",
          },
          4: {
            heading: "اختيار رائع وجودة عالية",
            text: "أحب تنوع الأنماط والملابس عالية الجودة على هذا الموقع الإلكتروني للأزياء.",
            metas: "عميل من اليابان",
            product_title: "عميل من اليابان",
          },
        },
      },
      brands: {
        title: "علاماتنا التجارية",
      },
      shopgram: {
        title: "معرض التسوق",
        subtitle: "اكتشف مجموعتنا من خلال مجتمعنا. شارك أسلوبك مع هدولة.",
        quick_add: "إضافة سريعة",
        view_product: "عرض المنتج",
      },
      features: {
        free_shipping: {
          title: "شحن مجاني",
          description: "شحن مجاني للطلبات فوق 120 دولار",
        },
        flexible_payment: {
          title: "دفع مرن",
          description: "ادفع ببطاقات ائتمان متعددة",
        },
        day_returns: {
          title: "إرجاع خلال 14 يوم",
          description: "خلال 30 يوماً للاستبدال",
        },
        support: {
          title: "دعم مميز",
          description: "دعم فني مميز ومتميز",
        },
        fast_free_shipping: {
          title: "شحن سريع ومجاني",
          description:
            "يتم شحن كل طلب مجانًا. لا حد أدنى، لا مستويات، لا طباعة دقيقة على الإطلاق.",
        },
        modular_design: {
          title: "تصميم معياري سهل النقل",
          description:
            "تصميمنا المعياري المبتكر مدفوع بالاعتقاد بأن الأثاث يجب أن يناسب هذا المنزل، والمنزل التالي.",
        },
        durable_materials: {
          title: "مواد فاخرة",
          description:
            "نستخدم فقط أفضل المواد بما في ذلك الجلد الأصلي والخياطة المعززة والإكسسوارات المعدنية الفاخرة.",
        },
        risk_free_trial: {
          title: "تجربة خالية من المخاطر لمدة 100 يوم",
        },
        warranty: {
          title: "ضمان مجاني لمدة 4 سنوات",
        },
        huge_selection: {
          title: "تشكيلة ضخمة",
          description:
            "مع أكثر من 1600 نمط جوارب ممتع، تشكيلة الجوارب لدينا لا مثيل لها!",
        },
        perfect_gift: {
          title: "هدية مثالية",
          description: "يصل كل طلب مغلفًا في مغلف لطيف وودود ليبدو وكأنه هدية",
        },
        pay_your_way: {
          title: "ادفع بطريقتك",
          description:
            "نقبل جميع بطاقات الائتمان الرئيسية ونقدم أقساطًا من خلال Shop Pay.",
        },
        high_quality_materials: {
          title: "تميز الحرفية",
          description:
            "كل حقيبة مصنوعة بدقة باستخدام مواد فاخرة لضمان المتانة والأناقة الخالدة.",
        },
        laconic_design: {
          title: "تصميم خالد",
          description:
            "تصاميم كلاسيكية لا تخرج عن الموضة أبداً. حقائبنا تجمع بين الأناقة والوظيفة.",
        },
        various_sizes: {
          title: "المقاس المثالي",
          description:
            "من المحافظ الصغيرة إلى حقائب السفر الواسعة، لدينا المقاس المثالي لكل احتياج.",
        },
      },
      footer: {
        logo_text: "هدولة",
        address:
          "العنوان: 1234 شارع الموضة، جناح 567، <br /> نيويورك، نيويورك 10001",
        email: "البريد الإلكتروني:",
        phone: "الهاتف:",
        get_direction: "احصل على الاتجاهات",
        help: "مساعدة",
        about_us: "معلومات عنا",
        useful_links: "روابط مفيدة",
        find_us: "ابحث عنا",
        find_location: "ابحث عن موقع أقرب إليك.",
        follow_us: "تابعنا",
        sign_up: "اشترك في البريد الإلكتروني",
        sign_up_desc:
          "اشترك للحصول على أحدث الوصولات، المبيعات، المحتوى الحصري، الأحداث والمزيد!",
        subscribe: "اشترك",
        rights_reserved: "© {{year}} هدولة. جميع الحقوق محفوظة",
        links: {
          privacy_policy: "سياسة الخصوصية",
          returns_exchanges: "الإرجاع والاستبدال",
          shipping: "الشحن",
          terms_conditions: "الشروط والأحكام",
          faqs: "الأسئلة الشائعة",
          compare: "مقارنة",
          my_wishlist: "قائمة رغباتي",
          our_story: "قصتنا",
          visit_our_store: "قم بزيارة متجرنا",
          contact_us: "اتصل بنا",
          about_us: "معلومات عنا",
          account: "الحساب",
        },
        success_subscribe: "لقد اشتركت بنجاح.",
        error_subscribe: "حدث خطأ ما",
      },
      nav: {
        home: "الرئيسية",
        products: "المنتجات",
        blog: "المدونة",
      },
      header: {
        logo_text: "هدولة",
        search: "بحث",
        account: "حسابي",
        wishlist: "المفضلة",
        cart: "عربة التسوق",
      },
      modal: {
        login: {
          title: "تسجيل الدخول",
          email: "البريد الإلكتروني *",
          password: "كلمة المرور *",
          forgot_password: "نسيت كلمة المرور؟",
          submit: "تسجيل الدخول",
          new_customer: "عميل جديد؟ أنشئ حسابك",
        },
        register: {
          title: "تسجيل جديد",
          first_name: "الاسم الأول",
          last_name: "اسم العائلة",
          email: "البريد الإلكتروني *",
          password: "كلمة المرور *",
          submit: "تسجيل",
          already_have_account: "لديك حساب بالفعل؟",
        },
        search: {
          title: "ابحث في موقعنا",
          placeholder: "بحث",
          quick_link: "روابط سريعة",
          need_inspiration: "هل تحتاج إلى إلهام؟",
          quick_links: {
            fashion: "الأزياء",
            men: "رجال",
            women: "نساء",
            accessories: "إكسسوارات",
          },
        },
        cart: {
          title: "عربة التسوق",
          buy_more:
            'اشتري <span class="price fw-6">{{amount}}</span> أكثر للاستمتاع <span class="fw-6">بشحن مجاني</span>',
          view_cart: "عرض السلة",
          checkout: "إتمام الشراء",
          continue_shopping: "متابعة التسوق",
          empty: "سلة التسوق فارغة",
        },
        reset_password: {
          title: "إعادة تعيين كلمة المرور",
          description: "سنرسل لك بريداً إلكترونياً لإعادة تعيين كلمة المرور",
          email: "البريد الإلكتروني *",
          cancel: "إلغاء",
          submit: "إعادة تعيين كلمة المرور",
        },
        sidebar: {
          title: "شريط جانبي للمنتج",
          shipping_delivery: "الشحن والتسليم",
          free_shipping: "شحن مجاني",
          free_shipping_desc: "شحن مجاني لجميع الطلبات الأمريكية",
          premium_support: "دعم مميز",
          premium_support_desc: "دعم على مدار 24 ساعة",
        },
        compare: {
          title: "مقارنة المنتجات",
          compare_button: "مقارنة",
          clear_all: "مسح الكل",
        },
      },
      cart: {
        title: "عربة التسوق",
        product: "المنتج",
        price: "السعر",
        quantity: "الكمية",
        total: "الإجمالي",
        remove: "إزالة",
        limited_products: "هذه المنتجات محدودة، أكمل الشراء خلال",
        empty: "سلة التسوق فارغة",
        explore_products: "استكشف المنتجات!",
        add_note: "إضافة ملاحظة للطلب",
        note_placeholder: "كيف يمكننا مساعدتك؟",
        estimate_shipping: "تقدير الشحن",
        country: "الدولة",
        town_city: "المدينة",
        address: "العنوان",
        phone: "رقم الهاتف",
        email: "البريد الإلكتروني",
        order_notes: "ملاحظات الطلب (اختياري)",
        buy_more_shipping:
          'اشتري <span class="price fw-6">{{amount}}</span> أكثر للاستمتاع <span class="fw-6">بشحن مجاني</span>',
        subtotal: "المجموع الفرعي",
        shipping: "الشحن",
        total: "الإجمالي",
        proceed_checkout: "المتابعة إلى الدفع",
        continue_shopping: "متابعة التسوق",
        you_may_also_like: "قد يعجبك أيضاً",
        gift_wrap_question: "هل تريد تغليف هدية؟",
        only: "فقط",
        add_gift_wrap: "إضافة تغليف هدية",
        zip_code: "الرمز البريدي",
        estimate: "تقدير",
        taxes_shipping_calculated:
          'الضرائب و<a href="#">الشحن</a> تُحسب عند الدفع',
        i_agree_with: "أوافق على",
        guarantee_safe_checkout: "ضمان الدفع الآمن",
      },
      checkout: {
        title: "إتمام الشراء",
        billing_details: "تفاصيل الفواتير",
        first_name: "الاسم الأول",
        last_name: "اسم العائلة",
        country_region: "الدولة/المنطقة",
        town_city: "المدينة",
        address: "العنوان",
        phone: "رقم الهاتف",
        email: "البريد الإلكتروني",
        order_notes: "ملاحظات الطلب (اختياري)",
        your_order: "طلبك",
        subtotal: "المجموع الفرعي",
        shipping: "الشحن",
        total: "الإجمالي",
        place_order: "تأكيد الطلب",
        empty: "سلة التسوق فارغة",
        explore_products: "استكشف المنتجات!",
      },
      error: {
        404: {
          title: "عذراً... هذا الرابط معطل.",
          description:
            "نأسف للإزعاج. انتقل إلى الصفحة الرئيسية لتصفح أحدث مجموعاتنا.",
          go_home: "الذهاب إلى الرئيسية",
        },
      },
      auth: {
        login: {
          title: "تسجيل الدخول",
          email: "البريد الإلكتروني *",
          password: "كلمة المرور *",
          forgot_password: "نسيت كلمة المرور؟",
          submit: "تسجيل الدخول",
          reset_password: "إعادة تعيين كلمة المرور",
          reset_description:
            "سنرسل لك بريداً إلكترونياً لإعادة تعيين كلمة المرور",
          cancel: "إلغاء",
          new_customer: "عميل جديد؟ أنشئ حسابك",
          new_customer_title: "أنا جديد هنا",
          new_customer_desc:
            "سجل للحصول على وصول مبكر للعروض بالإضافة إلى الوافدات الجديدة المخصصة والاتجاهات والعروض الترويجية. للانسحاب، انقر على إلغاء الاشتراك في رسائلنا الإلكترونية.",
        },
        register: {
          title: "تسجيل جديد",
          first_name: "الاسم الأول",
          last_name: "اسم العائلة",
          email: "البريد الإلكتروني *",
          password: "كلمة المرور *",
          submit: "تسجيل",
          already_have_account: "لديك حساب بالفعل؟",
        },
      },
      pages: {
        about: {
          title: "معلومات عنا",
          hero: {
            text: "تمكين النساء لتحقيق أهداف اللياقة البدنية بأناقة",
          },
          flat_title: {
            title: "نحن كونتينار",
            subtitle:
              "مرحباً بكم في متجر ملابس النساء الكلاسيكي، حيث نؤمن بأن الأناقة الخالدة لا تخرج عن الموضة أبداً. تتميز مجموعتنا بقطع كلاسيكية أنيقة ومتعددة الاستخدامات، مثالية لبناء خزانة ملابس تدوم لسنوات.",
          },
          established: {
            title: "تأسست - 1995",
            text: "تأسست كونتينار في عام 1995 على يد جين سميث، عاشقة الموضة التي لديها شغف بالأناقة الخالدة. كانت جين دائماً منجذبة للقطع الكلاسيكية التي يمكن ارتداؤها موسم بعد موسم، وآمنت أن هناك فجوة في السوق لمتجر يركز فقط على ملابس النساء الكلاسيكية. فتحت المتجر الأول في بلدة صغيرة في نيو إنجلاند، حيث أصبح بسرعة المفضل محلياً.",
          },
          mission: {
            title: "مهمتنا",
            text: "مهمتنا هي تمكين الناس من خلال الموضة المستدامة. نريد أن يبدو الجميع ويشعروا بالرضا، بينما نقوم بدورنا لمساعدة البيئة. نؤمن بأن الموضة يجب أن تكون أنيقة وبأسعار معقولة ومتاحة للجميع. الإيجابية الجسدية والشمولية هي قيم في قلب علامتنا التجارية.",
          },
          features: {
            title: "الجودة هي أولويتنا",
            subtitle1:
              "قام مصممو الأزياء الموهوبون لدينا بتجميع ملابس مثالية للموسم.",
            subtitle2: "لديهم طرق متنوعة لإلهام مظهرك الموضة القادم.",
            items: {
              0: {
                title: "مواد عالية الجودة",
                description:
                  "مصنوعة بدقة وتميز، ملابسنا الرياضية مصممة بعناية باستخدام مواد فاخرة لضمان راحة ومتانة لا مثيل لها.",
              },
              1: {
                title: "تصميم بسيط",
                description:
                  "البساطة المكررة. ملابسنا الرياضية تجسد جوهر التصميم البسيط، مما يوفر أناقة سهلة تتحدث عن نفسها.",
              },
              2: {
                title: "مقاسات متنوعة",
                description:
                  "مصممة لكل جسم وأي شخص، ملابسنا الرياضية تحتضن التنوع مع مجموعة واسعة من الأحجام والأشكال، تحتفل بجمال الفردية.",
              },
              3: {
                title: "تصميم بسيط",
                description:
                  "البساطة المكررة. ملابسنا الرياضية تجسد جوهر التصميم البسيط، مما يوفر أناقة سهلة تتحدث عن نفسها.",
              },
            },
          },
          testimonials: {
            title: "آراء عملائنا",
            subtitle: "استمع إلى ما يقولونه عنا",
            items: {
              0: {
                text: "لقد كنت أتسوق من هذا الموقع الإلكتروني للأزياء لأكثر من عام الآن ويمكنني أن أقول بثقة أنه أفضل موقع أزياء عبر الإنترنت. الشحن دائماً سريع وفريق خدمة العملاء ودود ومفيد. أنصح بشدة بهذا الموقع لأي شخص يبحث عن ملابس بأسعار معقولة.",
                authorName: "روبرت سميث",
              },
              1: {
                text: "لقد كنت أتسوق من هذا الموقع الإلكتروني للأزياء لأكثر من عام الآن ويمكنني أن أقول بثقة أنه أفضل موقع أزياء عبر الإنترنت. الشحن دائماً سريع وفريق خدمة العملاء ودود ومفيد. أنصح بشدة بهذا الموقع لأي شخص يبحث عن ملابس بأسعار معقولة.",
                authorName: "جينيفر يونيكس",
              },
            },
          },
          shopgram: {
            title: "معرض التسوق",
            subtitle: "استلهم ودع نفسك تستلهم، من موضة فريدة إلى أخرى.",
          },
        },
        contact: {
          title: "اتصل بنا",
          page_title: "اتصل بنا",
          visit_store: "قم بزيارة متجرنا",
          address: "العنوان",
          phone: "الهاتف",
          email: "البريد الإلكتروني",
          open_time: "ساعات العمل",
          open_time_desc: "تم إعادة فتح متجرنا للتسوق،",
          open_time_hours: "الاستبدال كل يوم من 11 صباحاً إلى 7 مساءً",
          get_in_touch: "تواصل معنا",
          get_in_touch_desc:
            "إذا كان لديك منتجات رائعة تصنعها أو تبحث عن العمل معنا، فاتصل بنا.",
          name: "الاسم *",
          email_placeholder: "البريد الإلكتروني *",
          message: "الرسالة",
          send: "إرسال",
          message_sent: "تم إرسال الرسالة بنجاح.",
          message_error: "حدث خطأ ما",
        },
        privacy: {
          title: "سياسة الخصوصية",
          heading: "سياسة الشركة الخاصة المحدودة",
          paragraph1:
            'الشركة الخاصة المحدودة وكل من شركاتها التابعة والأم والتابعة المعترف بها لتشغيل هذا الموقع ("نحن" أو "لنا") تدرك أنك تهتم بكيفية استخدام ومشاركة المعلومات المتعلقة بك. لقد أنشأنا سياسة الخصوصية هذه لإعلامك بالمعلومات التي نجمعها على الموقع، وكيف نستخدم معلوماتك والخيارات المتاحة لك حول طريقة جمع واستخدام معلوماتك. يرجى قراءة سياسة الخصوصية هذه بعناية. استخدامك للموقع يشير إلى أنك قد قرأت وقبلت ممارسات الخصوصية الخاصة بنا، كما هو موضح في سياسة الخصوصية هذه.',
          paragraph2:
            "يرجى العلم أن الممارسات الموضحة في سياسة الخصوصية هذه تنطبق على المعلومات التي تم جمعها من قبلنا أو شركاتنا التابعة أو الوكلاء: (1) من خلال هذا الموقع، (2) حيثما كان ذلك مناسباً، من خلال قسم خدمة العملاء لدينا فيما يتعلق بهذا الموقع، (3) من خلال المعلومات المقدمة إلينا في متاجرنا المستقلة، و(4) من خلال المعلومات المقدمة إلينا بالتزامن مع العروض الترويجية التسويقية واليانصيب.",
          paragraph3:
            "نحن لسنا مسؤولين عن محتوى أو ممارسات الخصوصية على أي مواقع ويب.",
          paragraph4:
            'نحتفظ بالحق، وفقاً لتقديرنا الخاص، في تعديل أو تحديث أو إضافة أو إيقاف أو إزالة أو تغيير أي جزء من سياسة الخصوصية هذه، كلياً أو جزئياً، في أي وقت. عندما نعدل سياسة الخصوصية هذه، سنقوم بمراجعة تاريخ "آخر تحديث" الموجود في أعلى سياسة الخصوصية هذه.',
          paragraph5:
            "إذا قدمت معلومات إلينا أو قمت بالوصول إلى الموقع أو استخدامه بأي طريقة بعد تغيير سياسة الخصوصية هذه، فسيُعتبر أنك قد وافقت ووافقت بلا قيد أو شرط على مثل هذه التغييرات. ستكون أحدث نسخة من سياسة الخصوصية هذه متاحة على الموقع وستحل محل جميع الإصدارات السابقة من سياسة الخصوصية هذه.",
          paragraph6:
            "إذا كان لديك أي أسئلة بخصوص سياسة الخصوصية هذه، يجب عليك الاتصال بقسم خدمة العملاء لدينا عبر البريد الإلكتروني على marketing@company.com",
        },
        terms: {
          title: "الشروط والأحكام",
          section1: {
            title: "قد تتغير هذه الشروط والأحكام",
            content:
              "نحتفظ بالحق في تحديث أو تعديل هذه الشروط والأحكام في أي وقت دون إشعار مسبق. استخدامك لـ shop.company.com و shop.beetle.com.sg بعد أي تغيير من هذا القبيل يشكل موافقتك على اتباع والالتزام بالشروط والأحكام كما تم تغييرها. لهذا السبب، نشجعك على مراجعة هذه الشروط والأحكام كلما استخدمت هذا الموقع.",
          },
          section2: {
            title: "قيود المسؤولية",
            content1:
              "لن تتحمل الشركة المحدودة المسؤولية ولن تكون مسؤولة عن أي أضرار أو فيروسات قد تصيب جهاز الكمبيوتر الخاص بك أو معدات الاتصالات السلكية واللاسلكية أو الممتلكات الأخرى الناجمة عن أو الناشئة عن وصولك إلى أو استخدامك أو تصفحك لهذا الموقع أو تنزيلك لأي مواد من هذا الموقع. في أي حال من الأحوال لن تكون الشركة الخاصة المحدودة ولا مسؤوليها ومديروها وموظفوها ومساهموها وشركاتها التابعة ووكلاؤها وخلفاؤها ومتنازلون عنهم وشركاؤها في البيع بالتجزئة ولا أي طرف مشارك في إنشاء أو إنتاج أو نقل هذا الموقع مسؤولين أمام أي طرف عن أي أضرار غير مباشرة أو خاصة أو عقابية أو عرضية أو تبعية (بما في ذلك، دون حصر، تلك الناتجة عن الأرباح المفقودة أو البيانات المفقودة أو انقطاع الأعمال) الناشئة عن الاستخدام أو عدم القدرة على الاستخدام أو نتائج استخدام هذا الموقع أو أي مواقع ويب مرتبطة بهذا الموقع أو المواد أو المعلومات أو الخدمات الموجودة في أي أو جميع هذه المواقع، سواء كانت مبنية على الضمان أو العقد أو الضرر أو أي نظرية قانونية أخرى وما إذا كان قد تم إبلاغه بإمكانية حدوث مثل هذه الأضرار أم لا. القيود المذكورة أعلاه للمسؤولية لا تنطبق إلى الحد المحظور بموجب القانون. يرجى الرجوع إلى القوانين المحلية الخاصة بك لأي مثل هذه المحظورات.",
            content2:
              "في حالة وجود أي مشكلة مع هذا الموقع أو أي محتوى، فإنك توافق على أن العلاج الوحيد الخاص بك هو التوقف عن استخدام هذا الموقع. في حالة وجود أي مشكلة مع المنتجات أو الخدمات التي اشتريتها على أو من خلال هذا الموقع، فإنك توافق على أن العلاج الخاص بك، إن وجد، هو من الشركة المصنعة لمثل هذه المنتجات أو المورد لمثل هذه الخدمات، وفقاً لضمان الشركة المصنعة أو المورد، أو السعي للحصول على إرجاع واسترداد لمثل هذا المنتج أو الخدمات وفقاً لسياسات الإرجاع والاسترداد المنشورة على هذا الموقع. قد يتضمن هذا الموقع أخطاء أو أخطاء أو أخطاء مطبعية. لا يضمن CharlesKeith.com أن المحتوى سيكون غير منقطع أو خالٍ من الأخطاء.",
          },
          section3: {
            title: "حقوق النشر والعلامات التجارية",
            content:
              "ما لم يُذكر خلاف ذلك، فإن المواد الموجودة على هذا الموقع، بما في ذلك على سبيل المثال لا الحصر النصوص والصور والرسوم التوضيحية والبرامج ومقاطع الصوت ومقاطع الفيديو وملفات الرسوم المتحركة، تخضع لحقوق النشر والعلامات التجارية للشركة الخاصة المحدودة. وبالتالي، لا يجوز نسخ المواد الموجودة على هذا الموقع أو إعادة إنتاجها أو تعديلها أو نشرها أو نقلها أو توزيعها، كلياً أو جزئياً بأي شكل من الأشكال، دون الموافقة الخطية المسبقة من الشركة الخاصة المحدودة. جميع الحقوق محفوظة.",
          },
          section4: {
            title: "المنتجات والمحتوى والمواصفات",
            content:
              "جميع الميزات والمحتوى والمواصفات والمنتجات وأسعار المنتجات والخدمات الموصوفة أو المصورة على هذا الموقع عرضة للتغيير في أي وقت دون إشعار. أوزان وقياسات ووصفات معينة مماثلة تقريبية وموفرة لأغراض الراحة فقط. نبذل جميع الجهود المعقولة لعرض خصائص منتجاتنا بدقة، بما في ذلك الألوان المناسبة؛ ومع ذلك، فإن اللون الفعلي الذي تراه سيعتمد على نظام الكمبيوتر الخاص بك ولا يمكننا ضمان أن جهاز الكمبيوتر الخاص بك سيعرض مثل هذه الألوان بدقة. لا يعني تضمين أي منتجات أو خدمات في هذا الموقع في وقت معين أو يضمن أن هذه المنتجات أو الخدمات ستكون متاحة في أي وقت. من مسؤوليتك التأكد من الامتثال لجميع القوانين المحلية والدولية والدولية المعمول بها فيما يتعلق بحيازة واستخدام وبيع أي عنصر تم شراؤه من هذا الموقع. من خلال تقديم طلب، فإنك تمثل أن المنتجات المطلوبة سيتم استخدامها فقط بطريقة قانونية.",
          },
          section5: {
            title: "قيود الشحن",
            content:
              "عند تقديم طلب، سيتم شحنه إلى عنوان محدد من قبل المشتري طالما أن عنوان الشحن هذا متوافق مع قيود الشحن الواردة في هذا الموقع. جميع المشتريات من هذا الموقع تتم بموجب عقد شحن. نتيجة لذلك، تنتقل مخاطر الخسارة والملكية للعناصر المشتراة من هذا الموقع إليك عند تسليم العناصر إلى الناقل. أنت مسؤول عن تقديم أي مطالبات مع الناقلين للشحنات التالفة و/أو المفقودة.",
          },
          section6: {
            title: "الرسوم والضرائب",
            content:
              "أنت مسؤول عن الرسوم والضرائب خارج سنغافورة. جميع العناصر التي تدخل دولة أجنبية تخضع للتفتيش الجمركي وتقييم الرسوم والضرائب وفقاً للقوانين الوطنية لتلك الدولة.",
          },
          section7: {
            title: "حسابك",
            content:
              "أنت مسؤول عن الحفاظ على سرية معلومات حسابك وكلمة المرور، وتوافق على قبول المسؤولية عن جميع الأنشطة التي تحدث تحت حسابك وكلمة المرور. يحتفظ هذا الموقع والشركة المحدودة بالحق في رفض الخدمة وإنهاء الحسابات وإزالة أو تحرير المحتوى أو إلغاء الطلبات. من خلال تقديم طلب، فإنك تضمن أنك تزيد عن 18 عاماً، وأنك تقدم لـ shop.company.com أو shop.beetle.com.sg معلومات دقيقة وصادقة وأن لديك السلطة لتقديم الطلب.",
          },
          section8: {
            title: "سياسة الاستبدال والاسترداد (منافذ سنغافورة فقط)",
            content:
              "يمكن استبدال البضائع الجديدة غير المستخدمة بسعر كامل تم شراؤها في متجر البيع بالتجزئة في أي بوتيك مع إيصال أصلي خلال 7 أيام من الشراء. بعد 7 أيام، قد لا يتم استبدال البضائع. نقدم سياسة عدم الاسترداد على جميع البضائع، ومع ذلك، بالنسبة للبضائع المؤهلة للاستبدال، قد يتم استبدال العنصر برصيد المتجر الذي قد يُستخدم في منافذنا في سنغافورة فقط. قد لا يتم استبدال أو إرجاع البضائع المعروضة للبيع. يجب إرجاع جميع البضائع في حالة قابلة للبيع، وإلا لن يُسمح بالاستبدال. نحتفظ بالحق في رفض أي شكل من أشكال الاستبدال دون الإيصال الأصلي.",
          },
          section9: {
            title: "سياسة الاستبدال والاسترداد (المتجر الإلكتروني)",
            subtitle: "الاتصالات الإلكترونية",
            content1:
              "عندما تزور هذا الموقع و/أو ترسل بريداً إلكترونياً إلينا، فإنك توافق على تلقي الاتصالات الإلكترونية منا. أنت توافق على أن جميع الاتفاقيات والإشعارات والكشوفات والاتصالات الأخرى التي أرسلناها إليك إلكترونياً تلبي أي متطلب قانوني بأن تكون مثل هذه الاتصالات كتابية",
            content2:
              'استثناءات الضمانات. لا تقدم الشركة الخاصة المحدودة أي تمثيل أو ضمان فيما يتعلق بالحالة الجيدة أو حالة هذا الموقع، أو ملاءمته للاستخدام، أو أن استخدامه سيكون غير منقطع أو خالٍ من الأخطاء. جميع المعلومات أو المواد المقدمة في هذا الموقع لك "كما هي" وبدون ضمانات من أي نوع، صريحة أو ضمنية، بما في ذلك دون حصر، ضمانات أو شروط القابلية للتسويق واللياقة والجودة والمتانة أو الملاءمة لأي غرض معين، أو عدم الانتهاك.',
          },
        },
        shipping: {
          title: "الشحن والتسليم",
          delivery: "التوصيل",
          delivery_desc1: "جميع الطلبات يتم شحنها مع UPS Express.",
          delivery_desc2:
            "شحن مجاني دائماً للطلبات التي تزيد عن 250 دولار أمريكي.",
          delivery_desc3: "جميع الطلبات يتم شحنها مع رقم تتبع UPS.",
          returns: "الإرجاع",
          returns_desc1:
            "العناصر المرجعة خلال 14 يوماً من تاريخ الشحن الأصلي في نفس الحالة الجديدة ستكون مؤهلة لاسترداد كامل أو رصيد المتجر.",
          returns_desc2:
            "سيتم إرجاع المبالغ المستردة إلى طريقة الدفع الأصلية المستخدمة للشراء.",
          returns_desc3:
            "العميل مسؤول عن رسوم الشحن عند إجراء الإرجاع ورسوم الشحن/المعالجة للشراء الأصلي غير قابلة للاسترداد.",
          returns_desc4: "جميع عناصر التخفيضات هي مشتريات نهائية.",
          help: "مساعدة",
          help_desc: "اتصل بنا إذا كان لديك أي أسئلة و/أو مخاوف أخرى.",
          email: "البريد الإلكتروني:",
          phone: "الهاتف:",
        },
        delivery_return: {
          title: "التوصيل والإرجاع",
        },
        faq: {
          title: "الأسئلة الشائعة",
          faq_01: "الأسئلة الشائعة 01",
          faq_02: "الأسئلة الشائعة 02",
          have_question: "لديك سؤال",
          have_question_desc1:
            "إذا كان لديك مشكلة أو سؤال يتطلب مساعدة فورية، يمكنك النقر على الزر أدناه للدردشة المباشرة مع ممثل خدمة العملاء.",
          have_question_desc2:
            "يرجى السماح بـ 06 - 12 يوماً عمل من وقت وصول الطرد إلينا لإصدار استرداد.",
          contact_us: "اتصل بنا",
          live_chat: "دردشة مباشرة",
          shopping_information: "معلومات التسوق",
          payment_information: "معلومات الدفع",
          order_returns: "إرجاع الطلبات",
          shopping: {
            items: {
              0: {
                title: "هل يعيش كبار السن في منازلهم؟",
                content:
                  "الطريقة المثالية للاستمتاع بتخمير الشاي على الفاكهة المتدلية المنخفضة لتحديدها. Duis autem vel eum iriure dolor in hendrerit vulputate velit esse molestie consequat, vel illum dolore eu feugiat nulla facilisis. بالنسبة لي، كان الجزء الأكثر أهمية في تحسين التصوير الفوتوغرافي هو مشاركته. Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
              },
              1: {
                title: "كم تكلفة الشحن وكم من الوقت سيستغرق؟",
                content:
                  "الطريقة المثالية للاستمتاع بتخمير الشاي على الفاكهة المتدلية المنخفضة لتحديدها. Duis autem vel eum iriure dolor in hendrerit vulputate velit esse molestie consequat, vel illum dolore eu feugiat nulla facilisis. بالنسبة لي، كان الجزء الأكثر أهمية في تحسين التصوير الفوتوغرافي هو مشاركته. Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
              },
              2: {
                title: "كم من الوقت سيستغرق للحصول على طردي؟",
                content:
                  "الطريقة المثالية للاستمتاع بتخمير الشاي على الفاكهة المتدلية المنخفضة لتحديدها. Duis autem vel eum iriure dolor in hendrerit vulputate velit esse molestie consequat, vel illum dolore eu feugiat nulla facilisis. بالنسبة لي، كان الجزء الأكثر أهمية في تحسين التصوير الفوتوغرافي هو مشاركته. Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
              },
              3: {
                title:
                  "العلامة التجارية هي ببساطة طريقة أكثر كفاءة لبيع الأشياء؟",
                content:
                  "الطريقة المثالية للاستمتاع بتخمير الشاي على الفاكهة المتدلية المنخفضة لتحديدها. Duis autem vel eum iriure dolor in hendrerit vulputate velit esse molestie consequat, vel illum dolore eu feugiat nulla facilisis. بالنسبة لي، كان الجزء الأكثر أهمية في تحسين التصوير الفوتوغرافي هو مشاركته. Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
              },
            },
          },
          payment: {
            items: {
              0: {
                title: "ما هي طرق الدفع التي تقبلونها؟",
                content:
                  "نقبل جميع بطاقات الائتمان الرئيسية بما في ذلك فيزا وماستركارد وأمريكان إكسبريس وديスカバー. نقبل أيضاً PayPal وطرق الدفع الآمنة الأخرى. تتم معالجة جميع المعاملات بأمان من خلال بوابة الدفع المشفرة الخاصة بنا.",
              },
              1: {
                title: "هل من الآمن استخدام بطاقتي الائتمانية على موقعكم؟",
                content:
                  "نعم، بالتأكيد. نستخدم تشفير SSL القياسي في الصناعة لحماية معلومات الدفع الخاصة بك. لا يتم تخزين تفاصيل بطاقتك الائتمانية على خوادمنا مطلقاً ويتم معالجتها بأمان من خلال شركاء بوابة الدفع لدينا.",
              },
              2: {
                title: "هل تقدمون خطط دفع أو أقساط؟",
                content:
                  "نعم، نقدم خيارات دفع مرنة بما في ذلك خدمات الشراء الآن والدفع لاحقاً وخطط الأقساط من خلال شركاء الدفع لدينا. تحقق من خيارات الدفع عند الدفع لمعرفة ما هو متاح لطلبك.",
              },
              3: {
                title: "ماذا يجب أن أفعل إذا تم رفض دفعي؟",
                content:
                  "إذا تم رفض دفعتك، يرجى التحقق من أن عنوان الفوترة الخاص بك يطابق العنوان المسجل لدى البنك أو شركة بطاقة الائتمان الخاصة بك. يمكنك أيضاً تجربة طريقة دفع مختلفة أو الاتصال ببنكك للتأكد من عدم وجود قيود على بطاقتك.",
              },
            },
          },
          returns: {
            items: {
              0: {
                title: "ما هي سياسة الإرجاع الخاصة بكم؟",
                content:
                  "نقدم سياسة إرجاع لمدة 30 يوماً على معظم العناصر. يجب إرجاع العناصر في حالتها الأصلية مع العلامات المرفقة. قد يكون لبعض العناصر مثل عناصر التخفيضات أو المنتجات المخصصة أو الملابس الداخلية سياسات إرجاع مختلفة. يرجى التحقق من صفحة المنتج للحصول على معلومات الإرجاع المحددة.",
              },
              1: {
                title: "كيف يمكنني إرجاع عنصر؟",
                content:
                  "لإرجاع عنصر، يرجى تسجيل الدخول إلى حسابك والذهاب إلى سجل طلباتك. حدد العنصر الذي تريد إرجاعه واتبع تعليمات الإرجاع. ستحصل على ملصق إرجاع يمكنك طباعته وإرفاقه بطردك. أسقطه في أي موقع شحن معتمد.",
              },
              2: {
                title: "كم من الوقت يستغرق معالجة الاسترداد؟",
                content:
                  "بمجرد استلامنا للعنصر المرتجع، سنقوم بمعالجة استردادك خلال 5-7 أيام عمل. سيتم إصدار الاسترداد إلى طريقة الدفع الأصلية المستخدمة للشراء. يرجى السماح بوقت إضافي لبنكك أو شركة بطاقة الائتمان لمعالجة الاسترداد.",
              },
              3: {
                title: "هل يمكنني استبدال عنصر بدلاً من إرجاعه؟",
                content:
                  "نعم، يمكنك استبدال العناصر بمقاس أو لون مختلف إذا كان متاحاً. ببساطة اختر خيار الاستبدال عند معالجة إرجاعك. إذا لم يكن العنصر الذي تريده متاحاً، سنقوم بمعالجة استرداد ويمكنك تقديم طلب جديد للعنصر الذي تريده.",
              },
            },
          },
        },
        store: {
          title: "متجرنا",
          store_locations: "مواقع المتاجر",
          get_directions: "احصل على الاتجاهات",
          store_paris: "كونتينار باريس",
          store_london: "كونتينار لندن",
          store_dubai: "كونتينار دبي",
          address_label: "العنوان",
          phone_label: "الهاتف",
          email_label: "البريد الإلكتروني",
          open_time_label: "ساعات العمل",
          open_time_desc: "تم إعادة فتح متجرنا للتسوق،",
          open_time_hours: "الاستبدال كل يوم من 11 صباحاً إلى 7 مساءً",
        },
        timeline: {
          title: "الجدول الزمني",
        },
        wishlist: {
          title: "قائمة الرغبات",
          your_wishlist: "قائمة رغباتك",
          empty: "قائمة رغباتك فارغة",
          explore_products: "استكشف المنتجات!",
        },
        compare: {
          title: "مقارنة",
          compare_products: "مقارنة المنتجات",
          remove: "إزالة",
          quick_view: "نظرة سريعة",
          quick_add: "إضافة سريعة",
          availability: "التوفر",
          in_stock: "متوفر",
          out_of_stock: "غير متوفر",
          vendor: "المورد",
          color: "اللون",
          empty: "لا توجد منتجات للمقارنة. أضف بعض المنتجات لمقارنتها!",
          explore_products: "استكشف المنتجات!",
          vendor_name: "كونتينار",
          color_values: "رمادي، وردي، وردي فاتح، أبيض",
        },
        brands: {
          title: "العلامات التجارية",
        },
        payment: {
          confirmation: {
            title: "تأكيد الدفع",
            page_title: "تأكيد الدفع",
            date: "التاريخ",
            payment_method: "طريقة الدفع",
            card_number: "رقم البطاقة",
            cardholder_name: "اسم حامل البطاقة",
            email: "البريد الإلكتروني",
            phone: "الهاتف",
            subtotal: "المجموع الفرعي",
            cancel_payment: "إلغاء الدفع",
            confirm_payment: "تأكيد الدفع",
          },
          failure: {
            title: "فشل الدفع",
            page_title: "فشل الدفع",
            description:
              "مرحباً. حاولنا خصم بطاقتك ولكن حدث خطأ ما. يرجى تحديث طريقة الدفع أدناه للمتابعة",
            update_payment: "تحديث طريقة الدفع",
            have_question: "لديك سؤال؟",
            contact_support: "اتصل بالدعم",
          },
        },
        invoice: {
          title: "الفاتورة",
          print_invoice: "طباعة هذه الفاتورة",
          invoice: "الفاتورة #",
          invoice_date: "تاريخ الفاتورة:",
          due_date: "تاريخ الاستحقاق:",
          supplier: "المورد",
          customer: "العميل",
          description: "الوصف",
          price: "السعر",
          vat: "ضريبة القيمة المضافة (20%)",
          total: "الإجمالي",
          total_due: "المبلغ المستحق",
        },
      },
      dashboard: {
        my_account: "حسابي",
        dashboard: "لوحة التحكم",
        orders: "الطلبات",
        my_orders: "طلباتي",
        order: "الطلب",
        date: "التاريخ",
        status: "الحالة",
        total: "الإجمالي",
        actions: "الإجراءات",
        view: "عرض",
        on_hold: "قيد الانتظار",
        order_details: "تفاصيل الطلب",
        edit_account: "تعديل الحساب",
        my_account_edit: "تعديل حسابي",
        my_account_address: "عنوان حسابي",
        my_account_wishlist: "قائمة رغبات حسابي",
        account_details: "تفاصيل الحساب",
        addresses: "العناوين",
        wishlist: "قائمة الرغبات",
        logout: "تسجيل الخروج",
        hello: "مرحباً",
        from_dashboard: "من لوحة تحكم حسابك يمكنك عرض",
        recent_orders: "الطلبات الأخيرة",
        manage: "إدارة",
        shipping_billing: "عناوين الشحن والفوترة",
        and: "و",
        edit_password: "تعديل كلمة المرور وتفاصيل الحساب",
      },
      sidebar: {
        shop: {
          filters: "الفلاتر",
          categories: "الفئات",
          price: "السعر",
          size: "المقاس",
          color: "اللون",
          brand: "العلامة التجارية",
          availability: "التوفر",
          available: "متوفر",
          out_of_stock: "غير متوفر",
          clear_filter: "مسح الفلتر",
        },
        blog: {
          categories: "فئات المدونة",
          recent_post: "آخر المنشورات",
          tags: "علامات المدونة",
          instagram: "إنستغرام",
        },
      },
      product_card: {
        sold_out: "نفدت الكمية",
        quick_add: "إضافة سريعة",
        add_to_wishlist: "إضافة إلى المفضلة",
        already_wishlisted: "مضاف بالفعل",
        add_to_compare: "إضافة للمقارنة",
        already_compared: "مضاف للمقارنة بالفعل",
        quick_view: "نظرة سريعة",
        add_to_cart: "إضافة إلى السلة",
        view_cart: "عرض السلة",
        already_added: "مضاف بالفعل",
      },
      product_detail: {
        color: "اللون:",
        size: "الحجم:",
        quantity: "الكمية:",
        people_viewing: "أشخاص يشاهدون هذا الآن",
        hurry_up: "أسرع! تنتهي العروض خلال:",
        off: "% خصم",
        in_stock: "متوفر",
        out_of_stock: "غير متوفر",
        sku: "رمز المنتج:",
        vendor: "المورد:",
        best_seller: "الأكثر مبيعاً",
        selling_fast: "يُباع بسرعة! 56 شخصاً لديهم هذا في سلاتهم.",
        percent_off: "% خصم",
        buy_with: "شراء مع",
        more_payment_options: "خيارات دفع أخرى",
        find_your_size: "ابحث عن مقاسك",
        categories: "الفئات:",
        tags: "العلامات:",
        share: "مشاركة:",
        description: "الوصف",
        additional_info: "معلومات إضافية",
        reviews: "التقييمات",
        compare_color: "مقارنة الألوان",
        ask_question: "اطرح سؤالاً",
        delivery_return: "التسليم والإرجاع",
        share_text: "مشاركة",
        estimate_delivery_times: "تقدير أوقات التسليم:",
        international: "دولي",
        united_states: "الولايات المتحدة",
        return_within: "الإرجاع خلال",
        days: "أيام",
        of_purchase: "من الشراء. الرسوم والضرائب غير قابلة للاسترداد.",
        guarantee_safe_checkout: "ضمان الدفع الآمن",
      },
      quick_view: {
        view_full_details: "عرض التفاصيل الكاملة",
      },
      recently_viewed: {
        title: "شوهد مؤخراً",
      },
      newsletter: {
        title: "اشترك في البريد الإلكتروني",
        description:
          "اشترك للحصول على أحدث الوصولات، المبيعات، المحتوى الحصري، الأحداث والمزيد!",
        placeholder: "أدخل بريدك الإلكتروني....",
        subscribe: "اشترك",
        success: "تم الاشتراك بنجاح.",
        error: "حدث خطأ ما",
        dont_miss_out: "لا تفوت الفرصة",
        early_bird: "كن أول من يحصل على المنتج الجديد بأسعار مبكرة.",
        email_required: "البريد الإلكتروني *",
        keep_updated: "أبقني على اطلاع",
        not_interested: "غير مهتم",
      },
      blog: {
        by: "بواسطة",
        on: "في",
        share: "مشاركة",
        related_posts: "مقالات ذات صلة",
        comments: "التعليقات",
        leave_comment: "اترك تعليقاً",
        comment_placeholder: "تعليقك",
        post_comment: "نشر التعليق",
      },
      shop: {
        new_arrival: "وصل حديثاً",
        new_arrival_desc: "تسوق من خلال أحدث مجموعاتنا من الأزياء",
        sort_by: "ترتيب حسب:",
        show: "عرض:",
        filter: "فلتر",
        clear_all: "مسح الكل",
        results: "نتائج",
        no_products: "لم يتم العثور على منتجات",
      },
      blog: {
        grid_title: "شبكة المدونة",
        home: "الرئيسية",
        fashion: "الأزياء",
        filter: "فلتر",
        posts_found: "منشور(ات) موجودة",
        read_more: "اقرأ المزيد",
        no_posts_found:
          "لم يتم العثور على منشورات مدونة تطابق المرشحات الخاصة بك.",
        sorting: {
          default: "افتراضي",
          alphabetically_az: "أبجدياً، أ-ي",
          alphabetically_za: "أبجدياً، ي-أ",
          latest: "الأحدث",
          oldest: "الأقدم",
        },
        filter_clear: "مسح الفلتر",
        filter_categories: "الفئات",
        pages: {
          blog_list: "قائمة المدونة",
          blog_sidebar_left: "المدونة مع الشريط الجانبي الأيسر",
          blog_sidebar_right: "المدونة مع الشريط الجانبي الأيمن",
          blog_detail: "تفاصيل المدونة",
          fashion: "الأزياء",
        },
      },
      not_found: {
        title: "عذراً... هذا الرابط معطل.",
        description:
          "نأسف للإزعاج. انتقل إلى الصفحة الرئيسية للاطلاع على أحدث مجموعاتنا.",
        go_home: "الذهاب إلى الصفحة الرئيسية",
      },
      home_men: {
        countdown: {
          title: "عرض لمرة واحدة فقط",
          description:
            "عروض خاصة لا يمكنك تفويتها: هذه الصفقات لن تدوم إلى الأبد!",
          shop_now: "تسوق الآن",
        },
        banner: {
          subheading: "احصل على موضةك هنا",
          heading: "مجموعات الربيع",
          description:
            "تسوق قمصان الحرير الفاخرة المصنوعة من حرير فائق النعومة قابل للغسيل.",
          shop_collection: "تسوق المجموعة",
        },
        marquee: {
          klarna: "اشتري الآن، ادفع لاحقاً مع كلارنا",
          free_delivery:
            "شحن مجاني وإرجاع مجاني لجميع الطلبات في المملكة المتحدة",
        },
        blogs: {
          title: "منشورات المدونة",
          read_more: "اقرأ المزيد",
        },
        collection_banner: {
          subheading: "احصل على موضةك هنا",
          heading: "خصم 60%",
          description:
            "تسوق قمصان الحرير الفاخرة المصنوعة من حرير فائق النعومة قابل للغسيل.",
          hurry_up: "أسرع!",
          deals_end: "تنتهي الصفقات خلال:",
          shop_collection: "تسوق المجموعة",
        },
      },
      home_accessories: {
        categories: {
          title: "تسوق حسب الفئة",
        },
        collections: {
          shop_collection: "تسوق المجموعة",
        },
        products: {
          hot_deals: "عروض ساخنة",
          loading: "جاري التحميل...",
          error: "فشل تحميل المنتجات",
        },
        products2: {
          best_seller: "الأكثر مبيعاً",
        },
        shopgram: {
          title: "شوب جرام",
          subtitle: "ألهم ودع نفسك تُلهم، من موضة فريدة إلى أخرى.",
        },
      },
      shop: {
        new_arrival: "وصل حديثاً",
        new_arrival_desc: "تسوق من خلال أحدث مجموعاتنا من الأزياء",
        sort_by: "ترتيب حسب:",
        show: "عرض:",
        filter: "فلتر",
        clear_all: "مسح الكل",
        clear_filter: "مسح الفلتر",
        results: "نتائج",
        no_products: "لم يتم العثور على منتجات",
        product_categories: "فئات المنتجات",
        availability: "التوفر",
        available: "متوفر",
        out_of_stock: "غير متوفر",
        price: "السعر",
        price_label: "السعر:",
        brand: "العلامة التجارية",
        color: "اللون",
        size: "المقاس",
        sort_default: "افتراضي",
        sort_az: "أبجدياً، أ-ي",
        sort_za: "أبجدياً، ي-أ",
        sort_price_low: "السعر، من الأقل إلى الأعلى",
        sort_price_high: "السعر، من الأعلى إلى الأقل",
        pages: {
          shop_men: "تسوق رجالي",
          shop_men_desc: "تسوق من خلال أحدث مجموعاتنا من الأزياء",
          shop_women: "تسوق نسائي",
          shop_women_desc: "تسوق من خلال أحدث مجموعاتنا من الأزياء",
        },
      },
    },
  },
};

// Initialize i18n differently for server and client
if (typeof window !== "undefined") {
  // Client-side: use language detector
  i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources,
      fallbackLng: "en",
      supportedLngs: ["en", "ar"],
      detection: {
        order: ["localStorage", "cookie", "htmlTag", "path", "subdomain"],
        caches: ["localStorage", "cookie"],
      },
      interpolation: {
        escapeValue: false,
      },
      react: {
        useSuspense: false,
      },
      returnNull: false,
      returnEmptyString: false,
    });
} else {
  // Server-side: always use English to prevent hydration mismatch
  i18n.use(initReactI18next).init({
    resources,
    lng: "en",
    fallbackLng: "en",
    supportedLngs: ["en", "ar"],
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
    returnNull: false,
    returnEmptyString: false,
  });
}

export default i18n;
