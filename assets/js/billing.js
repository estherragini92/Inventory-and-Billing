let customers =
JSON.parse(
localStorage.getItem("customers")
) || [];
let invoiceNumber =
Number(localStorage.getItem("invoiceNumber")) || 1;

let cart = [];

let subtotal = 0;
let gst = 0;

const billingProducts =
document.getElementById("billingProducts");

const cartItems =
document.getElementById("cartItems");


// SEARCH PRODUCTS
// SEARCH PRODUCTS
function searchBillingProduct(){

const search =
document
.getElementById("barcodeSearch")
.value
.toLowerCase();

const inventory =
JSON.parse(
localStorage.getItem("inventory")
) || [];


// FILTER PRODUCTS
const filtered =
inventory.filter(product =>

product.name
.toLowerCase()
.includes(search)

||

product.category
.toLowerCase()
.includes(search)

||

String(product.barcode)
.includes(search)

);


// CLEAR OLD RESULTS
billingProducts.innerHTML = "";


// NO RESULTS
if(filtered.length === 0){

billingProducts.innerHTML = `

<div class="
text-center
text-gray-500
p-5">

No Products Found

</div>

`;

return;

}


// SHOW PRODUCTS
filtered.forEach(product => {

billingProducts.innerHTML += `

<div class="
flex
justify-between
items-center
border
border-gray-200
rounded-xl
p-4
shadow-sm
hover:shadow-md
transition
mb-3
bg-white
cursor-pointer"

onclick='addToCart("${product.sku}")'>

<div>

<h3 class="
font-bold
text-lg
text-gray-800">

${product.name}

</h3>

<p class="
text-sm
text-gray-500">

Category:
${product.category}

</p>

<p class="
text-green-600
font-semibold
mt-1">

₹${product.price}

</p>

</div>

<!-- CLOSE ICON -->
<button
onclick='event.stopPropagation(); closeSearchItem(this)'
class="
bg-red-500
hover:bg-red-600
text-white
w-8
h-8
rounded-full
font-bold">

×

</button>

</div>

`;

});

}
function closeSearchItem(button){

  button.parentElement.remove();

}

// ADD TO CART
// ADD TO CART
function addToCart(sku){

console.log("ADD TO CART SKU:", sku);

const inventory =
JSON.parse(
localStorage.getItem("inventory")
) || [];


// FIND PRODUCT
const product =
inventory.find(
p => String(p.sku) === String(sku)
);

console.log("FOUND PRODUCT:", product);

if(!product){

alert("Product not found");

return;

}


// CHECK STOCK
if(product.quantity <= 0){

alert("Out of stock");

return;

}


// CHECK EXISTING
const existing =
cart.find(
item => String(item.sku) === String(sku)
);


// INCREASE QTY
if(existing){

existing.qty += 1;

}else{

cart.push({
...product,
qty: 1
});

}


// REDUCE STOCK
product.quantity -= 1;


// SAVE INVENTORY
localStorage.setItem(
"inventory",
JSON.stringify(inventory)
);


// REFRESH
renderCart();

if(typeof renderTable === "function"){
renderTable();
}

if(typeof updateSummary === "function"){
updateSummary();
}

console.log("CART:", cart);

}


// REMOVE ITEM
function removeFromCart(sku){

const inventory =
JSON.parse(
localStorage.getItem("inventory")
) || [];

// FIND CART ITEM
const cartItem =
cart.find(
item =>
String(item.sku) === String(sku)
);

if(!cartItem) return;

// RETURN STOCK
const product =
inventory.find(
p =>
String(p.sku) === String(sku)
);

if(product){

product.quantity += cartItem.qty;

}

// REMOVE ITEM
cart =
cart.filter(
item =>
String(item.sku) !== String(sku)
);

// SAVE
localStorage.setItem(
"inventory",
JSON.stringify(inventory)
);

// REFRESH
renderCart();

if(typeof renderTable === "function"){
renderTable();
}

if(typeof updateSummary === "function"){
updateSummary();
}

}


// RENDER CART
function renderCart(){

  subtotal = 0;
  gst = 0;

  cartItems.innerHTML = "";

  cart.forEach(item => {

    subtotal +=
      item.price * item.qty;

    const itemGST =
      (
        item.price *
        item.qty *
        (item.gst || 0)
      ) / 100;

    gst += itemGST;

    cartItems.innerHTML += `

    <div class="
      flex
      justify-between
      items-center
      border-b
      py-3">

      <div>

        <h3 class="font-semibold">
          ${item.name}
        </h3>

        <p class="text-sm text-gray-500">
          ₹${item.price}
        </p>

      </div>

      <div class="
        flex
        items-center
        gap-2">

        <!-- DECREMENT -->
        <button
          onclick="decreaseQty('${item.sku}')"
          class="
          bg-gray-300
          px-3
          py-1
          rounded">

          -

        </button>

        <!-- QTY -->
        <span class="
          font-bold
          min-w-[20px]
          text-center">

          ${item.qty}

        </span>

        <!-- INCREMENT -->
        <button
          onclick="increaseQty('${item.sku}')"
          class="
          bg-green-500
          text-white
          px-3
          py-1
          rounded">

          +

        </button>

        <!-- REMOVE -->
        <button
          onclick="removeFromCart('${item.sku}')"
          class="
          bg-red-500
          text-white
          px-3
          py-1
          rounded">

          ✕

        </button>

      </div>

    </div>

    `;

  });

  document.getElementById(
    "subtotal"
  ).innerText =
    subtotal.toFixed(2);

  document.getElementById(
    "gstTotal"
  ).innerText =
    gst.toFixed(2);

  document.getElementById(
    "grandTotal"
  ).innerText =
    (subtotal + gst).toFixed(2);

}
function increaseQty(sku){

  const inventory =
    JSON.parse(
      localStorage.getItem("inventory")
    ) || [];

  const item =
    cart.find(
      p => String(p.sku) === String(sku)
    );

  const stock =
    inventory.find(
      p => String(p.sku) === String(sku)
    );

  if(!item || !stock){

    alert("Product not found");
    return;

  }

  if(stock.quantity <= 0){

    alert("Out of stock");
    return;

  }

  item.qty += 1;

  stock.quantity -= 1;

  localStorage.setItem(
    "inventory",
    JSON.stringify(inventory)
  );

  renderCart();

}

function decreaseQty(sku){

  const inventory =
    JSON.parse(
      localStorage.getItem("inventory")
    ) || [];

  const item =
    cart.find(
      p => String(p.sku) === String(sku)
    );

  const stock =
    inventory.find(
      p => String(p.sku) === String(sku)
    );

  if(!item || !stock){

    return;

  }

  item.qty -= 1;

  stock.quantity += 1;

  // REMOVE ITEM IF 0
  if(item.qty <= 0){

    cart =
      cart.filter(
        p => String(p.sku) !== String(sku)
      );

  }

  localStorage.setItem(
    "inventory",
    JSON.stringify(inventory)
  );

  renderCart();

}
//open checkout

function openCheckout(){

document
.getElementById("checkoutModal")
.classList.remove("hidden");

}
function completeCheckout(){

const type =
document.getElementById(
"customerTypeSelect"
).value;

const mobile =
document.getElementById(
"customerMobile"
).value;

const pin =
document.getElementById(
"customerPin"
).value;


// TOTAL
let grandTotal = 0;

cart.forEach(item => {

grandTotal +=
(item.price * item.qty);

});


// =========================
// REGULAR CUSTOMER
// =========================

if(type === "regular"){

let customer =
customers.find(
c =>
c.mobile === mobile &&
c.pin === pin
);


// NEW CUSTOMER
if(!customer){

customer = {

mobile,
pin,
points: 0

};

customers.push(customer);

}


// ADD POINTS
// ₹1000 = 100 points

const earnedPoints =
Math.floor(grandTotal / 1000) * 100;

customer.points += earnedPoints;


// SAVE
localStorage.setItem(
"customers",
JSON.stringify(customers)
);


// SHOW POINTS
alert(
`Points Earned: ${earnedPoints}
Total Points: ${customer.points}`
);

}


// GENERATE BILL
generateBillPDF();


// EMPTY CART
cart = [];

renderCart();


// CLOSE MODAL
document
.getElementById("checkoutModal")
.classList.add("hidden");

}
function redeemGift(){

const mobile =
prompt("Enter Mobile");

const pin =
prompt("Enter PIN");


const customer =
customers.find(
c =>
c.mobile === mobile &&
c.pin === pin
);


if(!customer){

alert("Customer not found");

return;

}


// REQUIRE 500 POINTS
if(customer.points < 500){

alert("Not enough points");

return;

}


alert(
"Gift Redeemed Successfully!"
);


// RESET POINTS
customer.points = 0;


// SAVE
localStorage.setItem(
"customers",
JSON.stringify(customers)
);

}
/// =========================
// GENERATE BILL / INVOICE
// =========================

function generateBillPDF(type = "bill") {

  if(cart.length === 0){

    alert("Cart is empty");
    return;

  }

  // =========================
  // TOTALS
  // =========================

  let subtotal = 0;
  let gst = 0;

  cart.forEach(item => {

    subtotal += item.price * item.qty;

    gst += (
      item.price *
      item.qty *
      (item.gst || 0)
    ) / 100;

  });

  const total = subtotal + gst;

  // =========================
  // NUMBERS
  // =========================

  const billNo =
    "BILL-" +
    invoiceNumber.toString().padStart(4, "0");

  const invoiceNo =
    "INV-" +
    invoiceNumber.toString().padStart(4, "0");

  // =========================
  // CUSTOMER DETAILS
  // =========================

  const customerType =
    document.getElementById(
      "customerTypeSelect"
    ).value;

  let customerName = "";
  let customerMobile = "";

  if(customerType === "regular"){

    customerName =
      document.getElementById(
        "regularCustomerName"
      ).value;

    customerMobile =
      document.getElementById(
        "customerMobile"
      ).value;

  }else{

    customerName =
      document.getElementById(
        "walkinName"
      ).value;

  }

  if(!customerName){

    alert("Enter Customer Name");
    return;

  }

  // =========================
  // CUSTOMER POINTS
  // =========================

  let earnedPoints = 0;
  let totalPoints = 0;

  let customers =
    JSON.parse(
      localStorage.getItem("customers")
    ) || [];

  const customer =
    customers.find(
      c =>
      String(c.mobile) ===
      String(customerMobile)
    );

  if(customer){

    earnedPoints =
      Math.floor(total / 1000) * 100;

    totalPoints =
      customer.points || 0;

  }

  // =========================
  // SAVE INVOICE
  // =========================

  let invoices =
    JSON.parse(
      localStorage.getItem("invoices")
    ) || [];

  invoices.push({

    billNo: billNo,

    invoiceNo: invoiceNo,

    customer: customerName,

    grandTotal: total,

    pointsEarned: earnedPoints,

    date: new Date().toLocaleString()

  });

  localStorage.setItem(
    "invoices",
    JSON.stringify(invoices)
  );

  // =========================
  // COMMON TABLE ROWS
  // =========================

  let rows = "";

  cart.forEach(item => {

    rows += `

    <tr>

      <td>${item.name}</td>

      <td>${item.qty}</td>

      <td>₹${item.price}</td>

      <td>${item.gst || 0}%</td>

      <td>
        ₹${(item.price * item.qty).toFixed(2)}
      </td>

    </tr>

    `;

  });

  // =========================
  // BILL HTML
  // =========================

  let billHTML = `

  <html>

  <head>

    <title>Customer Bill</title>

    <style>

      body{
        font-family:Arial;
        padding:20px;
      }

      h1{
        text-align:center;
      }

      table{
        width:100%;
        border-collapse:collapse;
        margin-top:20px;
      }

      table,th,td{
        border:1px solid black;
      }

      th,td{
        padding:10px;
        text-align:center;
      }

      .total{
        margin-top:20px;
      }

      .points{
        margin-top:20px;
        background:#f3f4f6;
        padding:15px;
        border-radius:10px;
      }
@media print {

  body{
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

}
    </style>

  </head>

  <body>

    <h1>MY POS STORE</h1>

    <hr>

    <h2>
      Bill Number:
      ${billNo}
    </h2>

    <p>
      Customer:
      ${customerName}
    </p>

    <p>
      Date:
      ${new Date().toLocaleString()}
    </p>

    <table>

      <tr>

        <th>Item</th>
        <th>Qty</th>
        <th>Price</th>
        <th>GST</th>
        <th>Total</th>

      </tr>

      ${rows}

    </table>

    <div class="total">

      <p>
        Subtotal:
        ₹${subtotal.toFixed(2)}
      </p>

      <p>
        GST:
        ₹${gst.toFixed(2)}
      </p>

      <h2>
        Grand Total:
        ₹${total.toFixed(2)}
      </h2>

    </div>

    <div class="points">

      <h3>
        Reward Points
      </h3>

      <p>
        Points Earned:
        ${earnedPoints}
      </p>

      <p>
        Total Points:
        ${totalPoints}
      </p>

      <p>
        Reference Invoice:
        ${invoiceNo}
      </p>

    </div>

  </body>

  </html>

  `;

  // =========================
  // INVOICE HTML
  // =========================

  let invoiceHTML = `

  <html>

  <head>

    <title>Store Invoice</title>

    <style>

      body{
        font-family:Arial;
        padding:20px;
      }

      h1{
        text-align:center;
      }

      table{
        width:100%;
        border-collapse:collapse;
        margin-top:20px;
      }

      table,th,td{
        border:1px solid black;
      }

      th,td{
        padding:10px;
        text-align:center;
      }
@media print {

  body{
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

}
    </style>

  </head>

  <body>

    <h1>STORE INVOICE</h1>

    <hr>

    <h2>
      Invoice Number:
      ${invoiceNo}
    </h2>

    <p>
      Bill Reference:
      ${billNo}
    </p>

    <p>
      Customer:
      ${customerName}
    </p>

    <p>
      Date:
      ${new Date().toLocaleString()}
    </p>

    <table>

      <tr>

        <th>Item</th>
        <th>Qty</th>
        <th>Price</th>
        <th>GST</th>
        <th>Total</th>

      </tr>

      ${rows}

    </table>

    <h2>
      Grand Total:
      ₹${total.toFixed(2)}
    </h2>

  </body>

  </html>

  `;

  // =========================
  // OPEN WINDOWS
  // =========================

  if(type === "bill"){

    // BILL WINDOW
    const billWindow =
      window.open("", "_blank");

    billWindow.document.write(
      billHTML
    );

    billWindow.document.close();

    // INVOICE WINDOW
    const invoiceWindow =
      window.open("", "_blank");

    invoiceWindow.document.write(
      invoiceHTML
    );

    invoiceWindow.document.close();
setTimeout(() => {

  // BILL PRINT
  billWindow.focus();
  billWindow.print();

  // INVOICE PRINT
  invoiceWindow.focus();
  invoiceWindow.print();

}, 1000);
  }

  // ONLY INVOICE
  else if(type === "invoice"){

    const invoiceWindow =
      window.open("", "_blank");

    invoiceWindow.document.write(
      invoiceHTML
    );

    invoiceWindow.document.close();

    setTimeout(() => {

      invoiceWindow.print();

    }, 1000);

  }

  // =========================
  // SAVE NUMBER
  // =========================

  invoiceNumber++;

  localStorage.setItem(
    "invoiceNumber",
    invoiceNumber
  );

  // =========================
  // CLEAR CART
  // =========================

  cart = [];

  renderCart();

  loadInvoiceTable();

}


// SCANNER
let html5Scanner;


// START SCANNER
function startScanner(){

html5Scanner =
new Html5Qrcode("reader");

Html5Qrcode
.getCameras()

.then(devices => {

if(
devices &&
devices.length
){

const cameraId =
devices[0].id;

html5Scanner.start(

cameraId,

{
fps:10,
qrbox:250
},

(scannedCode) => {

const cleanScan =
String(scannedCode)
.replace("CODE128:","")
.replace(/\s/g,"")
.trim();

console.log(
"Scanner read:",
cleanScan
);

findProductByBarcode(
cleanScan
);


// STOP AFTER SCAN
html5Scanner.stop();

},

(error) => {

console.log(error);

}

);

}

})

.catch(err => {

console.log(err);

});

}


// BARCODE MATCH
function findProductByBarcode(barcode){

const inventory =
JSON.parse(
localStorage.getItem("inventory")
) || [];


// CLEAN SCANNED VALUE
const cleanScan =
String(barcode)
.replace("CODE128:", "")
.replace(/\s/g, "")
.trim();

console.log(
"Scanned Barcode:",
cleanScan
);


// FIND MATCH
const product =
inventory.find(item => {

const storedBarcode =
String(item.barcode)
.replace(/\s/g, "")
.trim();

console.log(
"Checking:",
storedBarcode
);

return storedBarcode === cleanScan;

});


if(product){

alert(
product.name + " added to cart"
);

addToCart(product.sku);

}else{

alert(
"Product not found"
);

console.log(
"Inventory:",
inventory
);

}

}
//Checkout 
// OPEN CHECKOUT
function openCheckoutModal(){

document
.getElementById("checkoutModal")
.classList.remove("hidden");

}

// CLOSE CHECKOUT
function closeCheckoutModal(){

document
.getElementById("checkoutModal")
.classList.add("hidden");


// CLEAR INPUTS
document.getElementById(
"walkinName"
).value = "";

document.getElementById(
"regularCustomerName"
).value = "";

document.getElementById(
"customerMobile"
).value = "";

document.getElementById(
"customerPinInput"
).value = "";

}

// =========================
// PROCESS CHECKOUT
// =========================

function processCheckout(){

  const customerType =
    document.getElementById(
      "customerTypeSelect"
    ).value;

  let customerName = "";
  let customerMobile = "";
  let customerPin = "";

  // REGULAR CUSTOMER
  if(customerType === "regular"){

    customerName =
      document.getElementById(
        "regularCustomerName"
      ).value;

    customerMobile =
      document.getElementById(
        "customerMobile"
      ).value;

    customerPin =
      document.getElementById(
        "customerPinInput"
      ).value;

    if(
      !customerName ||
      !customerMobile ||
      !customerPin
    ){

      alert(
        "Enter Name, Mobile and PIN"
      );

      return;

    }

    let customers =
      JSON.parse(
        localStorage.getItem("customers")
      ) || [];

    let existing =
      customers.find(
        c =>
        String(c.mobile) ===
        String(customerMobile)
      );

    if(!existing){

      existing = {

        name: customerName,

        mobile: customerMobile,

        pin: customerPin,

        points: 0

      };

      customers.push(existing);

    }

    let total = 0;

    cart.forEach(item => {

      total +=
        item.price * item.qty;

    });

    const earnedPoints =
      Math.floor(total / 1000) * 100;

    existing.points += earnedPoints;

    localStorage.setItem(
      "customers",
      JSON.stringify(customers)
    );

  }

  // WALK-IN CUSTOMER
  else{

    customerName =
      document.getElementById(
        "walkinName"
      ).value;

    if(!customerName){

      alert(
        "Enter Customer Name"
      );

      return;

    }

  }

  // GENERATE BOTH
  generateBillPDF("bill");

  closeCheckoutModal();

}

function generateInvoiceOnly(){

generateBillPDF("invoice");

}
//invoice table
function loadInvoiceTable(){

  const invoices =
    JSON.parse(
      localStorage.getItem("invoices")
    ) || [];

  console.log("Invoices:", invoices);

  const tableBody =
    document.getElementById(
      "invoiceTableBody"
    );

  if(!tableBody){

    console.log(
      "invoiceTableBody not found"
    );

    return;

  }

  tableBody.innerHTML = "";

  // EMPTY STATE
  if(invoices.length === 0){

    tableBody.innerHTML = `

      <tr>

        <td
          colspan="6"
          class="border p-4 text-center text-gray-500">

          No Invoice Records Found

        </td>

      </tr>

    `;

    return;

  }

  // SHOW DATA
  invoices.forEach(invoice => {

    tableBody.innerHTML += `

      <tr>

        <td class="border p-2">
          ${invoice.billNo}
        </td>

        <td class="border p-2">
          ${invoice.invoiceNo}
        </td>

        <td class="border p-2">
          ${invoice.customer}
        </td>

        <td class="border p-2">
          ₹${Number(invoice.grandTotal).toFixed(2)}
        </td>

        <td class="border p-2 text-green-600 font-bold">
          ${invoice.pointsEarned}
        </td>

        <td class="border p-2">
          ${invoice.date}
        </td>

      </tr>

    `;

  });

}
function showSection(sectionId){

  // ALL SECTIONS
  const sections = document.querySelectorAll(".main-section");

  // HIDE ALL
  sections.forEach(section => {

    section.classList.add("hidden");

  });

  // SHOW ACTIVE
  const activeSection =
    document.getElementById(sectionId);

  if(activeSection){

    activeSection.classList.remove("hidden");

  }

}

loadInvoiceTable();
//clear and reload inventory
function clearInventoryData(){

  const confirmClear =
    confirm(
      "Are you sure you want to clear inventory?"
    );

  if(!confirmClear) return;

  // CLEAR INVENTORY
  localStorage.removeItem(
    "inventory"
  );


  // RELOAD PAGE
  location.reload();

}
