# + Pharmacy - Online Pharmacy Frontend

এটি একটি আধুনিক, responsive এবং interactive online pharmacy ওয়েবসাইট। এটি HTML, Tailwind CSS এবং Vanilla JavaScript দিয়ে তৈরি একটি frontend-only project। ব্যবহারকারী medicine এবং healthcare products দেখতে, search করতে, category দিয়ে filter করতে, cart manage করতে এবং demo checkout সম্পন্ন করতে পারবেন।

## Project Overview

+ Pharmacy একটি static e-commerce interface। এখানে কোনো backend server, database, authentication API বা live payment gateway নেই। Shopping cart এবং medicine reminder browser-এর `localStorage`-এ সংরক্ষিত থাকে।

মূল user flow:

1. ব্যবহারকারী homepage থেকে product বা category select করে।
2. Product page থেকে quantity বাড়িয়ে cart-এ যোগ করে।
3. Cart drawer থেকে quantity change বা item remove করে।
4. Checkout page-এ delivery details এবং payment method দেয়।
5. Demo order confirmation দেখানো হয় এবং cart খালি হয়ে যায়।

## Live Demo Flow

```text
index.html
   |
   | Search, category filter বা product click
   v
product.html?id=<product-id>
   |
   | Add to Cart / Buy Now
   v
Cart Drawer
   |
   | Checkout Now
   v
checkout.html
   |
   | Customer Details -> Payment Method -> Confirmation
   v
Order Confirmation
```

## Screens and Pages

### 1. Homepage - `index.html`

- Desktop এবং mobile navigation
- Promotional hero banner
- Fast Delivery, Genuine Medicines, Best Prices এবং Expert Support highlights
- 6টি product category
- 16টি product-এর dynamic grid
- Live search
- Category এবং search filtering
- Shopping cart drawer
- Product detail page-এর link
- Medicine reminder
- Prescription upload modal
- Doctor consultation modal
- Lab test booking modal
- Contact modal
- Header profile icon opens the sign-in page
- Responsive footer

### 2. Sign In - `signin.html`

- Email and password form with responsive neumorphic styling
- Optional email remembrance on the current browser
- Password is never saved or sent anywhere
- Forgot-password and social sign-in actions explain that their services are not connected
- Sign-in is currently a frontend-only demo; no account or authentication service exists
- Browsing and checkout remain available without signing in

### 3. Product Details - `product.html`

`product.html?id=PRODUCT_ID` URL query parameter ব্যবহার করে নির্দিষ্ট product load করে।

- Product image, name, manufacturer এবং pack size
- Rating ও review count
- Current price, old price এবং discount
- Quantity selector
- Add to Cart
- Buy Now
- Product description
- Key highlights
- Directions for use
- Safety advice
- Related medicines
- Shared cart drawer

### 4. Checkout - `checkout.html`

Checkout-এর তিনটি ধাপ রয়েছে:

1. Customer Details
   - Full Name
   - Phone Number
   - Email Address
   - City / Area
   - Full Delivery Address

2. Payment Method
   - Mastercard
   - VISA
   - PayPal
   - Cash on Delivery

3. Confirmation
   - Random demo Order ID
   - Customer name
   - Delivery area
   - Selected payment method
   - Item count এবং total amount

Delivery charge:

- ৳500 বা তার বেশি subtotal হলে delivery charge free।
- ৳500-এর নিচে ৳40 delivery charge যোগ হয়।

> Payment form demo purpose-এর জন্য interface হিসেবে কাজ করে। কোনো payment data পাঠানো হয় না এবং কোনো real transaction হয় না।

## Main Features

- Responsive desktop, tablet এবং mobile layout
- Tailwind CSS utility-based design
- Mobile hamburger menu এবং expandable navigation
- Live product search
- Category filtering
- 16টি built-in product
- Dynamic product details
- Related products
- Quantity and cart management
- Persistent cart with `localStorage`
- Persistent medicine reminders
- Prescription image/PDF selection and preview
- Doctor consultation demo form
- Lab test scheduling demo form
- 24/7 helpline and inquiry demo form
- Guest profile demo
- Toast notifications
- Keyboard Escape handling for drawers/modals
- Accessible labels এবং semantic elements

## Technology Stack

| Technology | Purpose |
| --- | --- |
| HTML5 | Pages and semantic structure |
| Tailwind CSS CDN | Styling and responsive UI |
| Vanilla JavaScript | State, filtering, cart এবং forms |
| Google Fonts | Plus Jakarta Sans typography |
| `localStorage` | Cart and reminder persistence |
| Inline SVG | Icons and visual elements |

No build tool, framework বা package installation প্রয়োজন নেই।

## Project Structure

```text
Online Pharmacy/
|-- index.html
|-- signin.html
|-- product.html
|-- checkout.html
|-- Readme.Md
|-- assets/
|   |-- logo.png
|   |-- hero-pharmacy.jpg
|   |-- paracetamol.jpg
|   |-- vitamin-c.jpg
|   |-- omeprazole.jpg
|   |-- thermometer.jpg
|   |-- metformin.svg
|   `-- ...other product images
`-- js/
    |-- products-data.js
    |-- app.js
    |-- signin.js
    |-- product-details.js
    `-- checkout.js
```

### File Responsibilities

| File | Responsibility |
| --- | --- |
| `index.html` | Homepage, navigation, sections, cart drawer এবং service modals |
| `signin.html` | Sign-in form and responsive account-access screen |
| `product.html` | Product details layout এবং cart drawer |
| `checkout.html` | 3-step checkout interface |
| `js/products-data.js` | Categories এবং product catalog |
| `js/app.js` | Homepage search, filtering, cart, reminders এবং modals |
| `js/signin.js` | Demo sign-in messaging and optional remembered email |
| `js/product-details.js` | URL-based product rendering এবং product page cart |
| `js/checkout.js` | Customer details, payment UI, total calculation এবং confirmation |
| `assets/` | Logo, hero image এবং product images |

## Requirements

- Modern browser:
  - Google Chrome
  - Microsoft Edge
  - Firefox
  - Safari
- Internet connection for:
  - Tailwind CSS CDN
  - Google Fonts
- Local server recommended for consistent browser behavior

## Run the Project

### Option 1: VS Code Live Server

1. VS Code খুলুন।
2. `Online Pharmacy` folder-টি open করুন।
3. VS Code Extensions থেকে **Live Server** install করুন।
4. `index.html`-এ right-click করুন।
5. **Open with Live Server** select করুন।
6. ডিফল্টভাবে সাধারণত `http://127.0.0.1:5500/index.html` খুলবে।

### Option 2: VS Code Simple Browser or Live Preview

1. `index.html` open করুন।
2. VS Code-এর browser preview বা local server command ব্যবহার করুন।
3. Checkout-এর জন্য JavaScript এবং local server path যথাযথভাবে load হতে হবে।

### Option 3: Python HTTP Server

Python installed থাকলে project folder-এ terminal খুলে চালান:

```bash
cd "H:\Online Pharmacy"
python -m http.server 8000
```

Browser-এ খুলুন:

```text
http://localhost:8000/
```

### Option 4: Node.js HTTP Server

Node.js এবং `npx` available থাকলে:

```bash
cd "H:\Online Pharmacy"
npx serve .
```

Terminal প্রদর্শিত URL খুলুন।

> সরাসরি `file://` দিয়ে page খুললেও কিছু কিছু browser feature কাজ করতে পারে, তাই HTTP local server ব্যবহার করাই ভালো।

## How to Test the Features

### Search

1. Homepage খুলুন।
2. Search box-এ যেমন `Paracetamol`, `Vitamin`, `Cough` বা `BP` লিখুন।
3. Live filtering বা Search button দিয়ে medicine grid update হবে।

### Category Filter

1. **Shop by Category** section থেকে category select করুন।
2. অথবা navbar dropdown থেকে category select করুন।
3. Product grid category অনুযায়ী update হবে।

### Cart

1. Product card-এর **Add to Cart** button চাপুন।
2. Header-এর cart icon থেকে drawer খুলুন।
3. `+` এবং `−` দিয়ে quantity change করুন।
4. Trash/remove icon দিয়ে item delete করুন।
5. **Clear** দিয়ে পুরো cart খালি করুন।
6. Checkout-এর জন্য **Checkout Now** চাপুন।

### Product Details

একটি product image বা name-এ click করলে:

```text
product.html?id=<product-id>
```

পাতায় full product details দেখাবে।

### Checkout

1. Cart-এ অন্তত একটি item রাখুন।
2. **Checkout Now** চাপুন।
3. Customer details পূরণ করে payment step-এ যান।
4. VISA, Mastercard, PayPal বা COD বেছে নিন।
5. Card বা PayPal field পূরণ করে confirm করুন।
6. Confirmation page এবং generated demo order ID দেখুন।

### Medicine Reminder

1. **Medicine Reminder** modal খুলুন।
2. Medicine name, daily time এবং optional note দিন।
3. **Add Reminder** চাপুন।
4. Reminder browser storage-এ save হবে।
5. Delete button দিয়ে removable।

## Product Catalog

`js/products-data.js`-এ মোট 16টি product রয়েছে:

- Paracetamol 500 mg
- Vitamin C 1000 mg
- Omeprazole 20 mg
- Cough Syrup 100 ml
- Digital Thermometer
- Ashwagandha 500 mg
- Complete First Aid Kit
- Antiseptic Hand Sanitizer
- Cetirizine 10 mg
- Oral Rehydration Salts
- Metformin 500 mg
- Azithromycin 500 mg
- Digital BP Monitor
- Fingertip Pulse Oximeter
- Calcium + Vitamin D3
- Antiseptic Cream 50 g

Catalog-এর category:

- All Medicines
- Healthcare Devices
- Ayurveda
- Vitamins & Supplements
- First Aid
- Personal Care

## Data Structure

### Product Object

নতুন product যোগ করতে `js/products-data.js`-এর `PRODUCTS` array-তে নিচের মতো object ব্যবহার করুন:

```javascript
{
  id: 17,
  name: 'Example Medicine',
  category: 'vitamins',
  categoryLabel: 'Vitamins & Supplements',
  manufacturer: 'Example Pharma',
  packSize: 'Box of 30 Tablets',
  price: 250,
  oldPrice: 300,
  discount: '17% Off',
  rating: 4.8,
  reviews: '500',
  image: 'assets/example-product.jpg',
  description: 'Short product description.',
  dosage: 'Usage instructions.',
  highlights: [
    'Highlight 1',
    'Highlight 2'
  ],
  safety: 'Safety information.',
}
```

`id` unique হতে হবে। Product image-টি `assets/` folder-এ রাখুন এবং image path object-এর `image` property-তে দিন।

### New Category

নতুন category যোগ করতে `CATEGORIES` array-তে item দিন:

```javascript
{
  id: 'new-category',
  label: 'New Category',
  icon: '<svg ...>...</svg>',
}
```

তারপর product object-এর `category` property-তে ওই `id` ব্যবহার করুন।

## Browser Storage

Project দুটি localStorage key ব্যবহার করে:

| Key | Data |
| --- | --- |
| `pharmacy_cart_v1` | Shopping cart items এবং quantities |
| `pharmacy_reminders_v1` | Medicine reminder list |

Cart clear করতে browser console বা DevTools Application panel ব্যবহার করা যাবে:

```javascript
localStorage.removeItem('pharmacy_cart_v1');
localStorage.removeItem('pharmacy_reminders_v1');
```

তারপর page refresh করতে হবে।

## Customization

### Brand Name and Title

HTML-এর `<title>` এবং Pharmacy text পরিবর্তন করুন:

- `index.html`
- `product.html`
- `checkout.html`
- `js/products-data.js`

### Theme Colors

Tailwind CDN configuration-এর `pharmacy` color object পরিবর্তন করা যায়।

```javascript
colors: {
  pharmacy: {
    500: '#10a352',
    600: '#078842',
    700: '#066c35',
  },
}
```

প্রতি HTML file-এর Tailwind config-এ একই রঙ প্রয়োগ করা প্রয়োজন।

### Delivery Charge

`js/checkout.js`-এর constants পরিবর্তন করুন:

```javascript
const DELIVERY_FEE = 40;
const FREE_DELIVERY_THRESHOLD = 500;
```

### Product Grid

Homepage-এর product card এবং quantity behavior `js/app.js`-এ control হয়।

## Current Limitations

এটি একটি frontend prototype। Production-ready হওয়ার জন্য নিচের integration প্রয়োজন:

- Backend/API
- Database
- Real user authentication
- Sign-in, password recovery, and social login services
- Server-side session management
- Real payment gateway
- Card, PayPal বা COD transaction processing
- Order database ও order tracking
- Prescription upload storage
- Doctor and lab booking API
- Medicine reminder notification/backend scheduler
- Pharmacy license verification
- Inventory management
- Discount/coupon system
- Order cancellation and refund workflow
- Production security and validation
- HTTPS এবং encrypted server communication

এই project-এ displayed card/payment fields বা “Payment Confirmed” status actual payment করে না। Customer details বা card details কোনো serverে পাঠানো হয় না।

## Security and Privacy Notes

- Card details localStorage-এ save করা হয় না।
- Checkout customer details শুধু current browser session variable-এ ব্যবহার হয়।
- Demo card fields production payment credential হিসেবে ব্যবহার করা উচিত নয়।
- Prescription preview browser-side `FileReader` দিয়ে দেখানো হয়।
- Form submission backendে data পাঠায় না।
- Real pharmacy service deploy করার আগে secure backend, privacy policy এবং regulatory requirement বসাতে হবে।

## Deployment

Static hosting services ব্যবহার করে deploy করা যায়:

- GitHub Pages
- Netlify
- Vercel
- Cloudflare Pages
- Apache/Nginx static server

Deployment-এর আগে নিশ্চিত করুন:

- সব relative asset path ঠিক আছে।
- `js/products-data.js` তিনটি script-পেজে সঠিকভাবে load হয়।
- Tailwind CDN এবং Google Fonts network থেকে load হয়।
- Browser cache বা old `localStorage` data থেকে conflict নেই।

## Troubleshooting

### Page blank or products not showing

- Browser console খুলে JavaScript error দেখুন।
- `js/products-data.js` load হয়েছে কি verify করুন।
- HTML এবং JS file একই project path-এ আছে কি check করুন।
- HTTP server থেকে project চালান।

### Tailwind style missing

- Internet connection আছে কি দেখুন।
- Tailwind CDN script load হয়েছে কি verify করুন।
- CSP বা ad blocker CDN script block করছে কি না পরীক্ষা করুন।

### Cart item absent after refresh

- localStorage enabled আছে কি দেখুন।
- Same origin বা localhost port ব্যবহার করছেন কি নিশ্চিত করুন।
- Browser private/incognito mode localStorage behavior পরিবর্তন করতে পারে।
- `pharmacy_cart_v1` key delete হয়নি কি check করুন।

### Checkout showing “Your cart is empty”

- প্রথমে homepage বা product page থেকে cart-এ item যোগ করুন।
- `localStorage` clear করে cart add করলে checkout কাজ করবে।

### Product page showing “Product not found”

- URL-এ valid product ID দিন:

```text
product.html?id=1
```

- IDটি `PRODUCTS` array-তে আছে কি verify করুন।

## Folder Setup Checklist

- [ ] `index.html` root folder-এ আছে
- [ ] `product.html` root folder-এ আছে
- [ ] `checkout.html` root folder-এ আছে
- [ ] `js/` folder-এ তিনটি JavaScript file আছে
- [ ] `assets/` folder-এ logo, hero এবং product images আছে
- [ ] Tailwind CDN internet থেকে load হয়
- [ ] Local server চালু আছে

## Future Improvements

- React বা Vue দিয়ে component architecture
- Node.js/Express বা PHP backend
- MongoDB/MySQL database
- JWT বা secure session-based authentication
- Live medicine inventory
- Admin dashboard
- Real payment gateway
- Order tracking dashboard
- Prescription verification workflow
- Medicine reminder push notification
- Search suggestions and filters
- Price range এবং rating sorting
- Pagination
- Multi-language support
- Automated tests

---

**Project:** + Pharmacy  
**Interface:** Online Medicine Store Frontend  
**Year:** 2026
