const medicines = [
    { id: 1, name: 'Amoxicillin 500mg', type: 'Antibiotic', purpose: 'Antibiotic for bacterial infections', price: 12.99, stock: 50, rx: true, color: 'bg-blue-600' },
    { id: 2, name: 'Ibuprofen 200mg', type: 'Pain Relief', purpose: 'Pain reliever and fever reducer', price: 8.99, stock: 100, rx: false, color: 'bg-blue-500' },
    { id: 3, name: 'Lisinopril 10mg', type: 'Cardiovascular', purpose: 'Blood pressure medication', price: 15.49, stock: 30, rx: true, color: 'bg-emerald-600' },
    { id: 4, name: 'Cetirizine 10mg', type: 'Allergy', purpose: 'Antihistamine for allergies', price: 9.99, stock: 75, rx: false, color: 'bg-purple-600' },
    { id: 5, name: 'Omeprazole 20mg', type: 'Digestive', purpose: 'Acid reflux and heartburn relief', price: 13.99, stock: 40, rx: false, color: 'bg-indigo-600' },
    { id: 6, name: 'Metformin 500mg', type: 'Diabetes', purpose: 'Diabetes type 2 management', price: 11.99, stock: 60, rx: true, color: 'bg-sky-600' },
    { id: 7, name: 'Vitamin D3 1000 IU', type: 'Supplement', purpose: 'Bone health supplement', price: 7.99, stock: 120, rx: false, color: 'bg-amber-500' },
    { id: 8, name: 'Aspirin 81mg', type: 'Cardiovascular', purpose: 'Low-dose heart health support', price: 6.99, stock: 90, rx: false, color: 'bg-teal-600' },
];

const categories = [
    { name: 'All Categories', icon: 'layout-grid' },
    { name: 'Antibiotic', icon: 'shield-alert' },
    { name: 'Pain Relief', icon: 'activity' },
    { name: 'Cardiovascular', icon: 'heart-pulse' },
    { name: 'Diabetes', icon: 'droplet' },
    { name: 'Allergy', icon: 'wind' },
    { name: 'Digestive', icon: 'activity' },
    { name: 'Supplement', icon: 'sparkles' },
];

let currentCart = [];
let activeCategory = 'All Categories';
let searchQuery = '';
let rxUploaded = false;
let isUserLoggedIn = false;

function renderCategories() {
    const container = document.getElementById('categories-list');
    container.innerHTML = categories.map(cat => {
        const isSelected = cat.name === activeCategory;
        const count = cat.name === 'All Categories' ? medicines.length : medicines.filter(m => m.type === cat.name).length;
        
        return `
            <div onclick="selectCategory('${cat.name}')" class="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${isSelected ? 'bg-blue-50 text-blue-600 font-bold' : 'text-slate-600 hover:bg-slate-50'}">
                <div class="flex items-center gap-2.5">
                    <i data-lucide="${cat.icon}" class="w-4 h-4"></i>
                    <span>${cat.name}</span>
                </div>
                <span class="text-[11px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-md">${count}</span>
            </div>
        `;
    }).join('');
    lucide.createIcons();
}

function renderProducts() {
    const container = document.getElementById('products-grid');
    
    const filtered = medicines.filter(med => {
        const matchesCategory = activeCategory === 'All Categories' || med.type === activeCategory;
        const matchesSearch = med.name.toLowerCase().includes(searchQuery.toLowerCase()) || med.purpose.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    document.getElementById('shelf-title').innerText = activeCategory;

    if (filtered.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-12 text-xs text-slate-400">No matching medicines found in this view shelf block.</div>`;
        return;
    }

    container.innerHTML = filtered.map(med => `
        <div class="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between hover:shadow-md hover:border-slate-300 transition-all group">
            <div>
                <div class="w-full h-24 ${med.color} rounded-xl mb-3 flex flex-col justify-center items-center text-white p-2 text-center transition-transform group-hover:scale-[1.02]">
                    <i data-lucide="pill" class="w-6 h-6 opacity-80 mb-1"></i>
                    <span class="text-[10px] font-bold uppercase tracking-wider block truncate w-full">${med.name}</span>
                </div>
                <h4 class="text-xs font-bold text-slate-800 line-clamp-1">${med.name}</h4>
                <p class="text-[10px] text-slate-400 mb-1.5 line-clamp-1">${med.purpose}</p>
                <div class="flex justify-between items-center text-[10px] text-slate-500 mb-3">
                    <div>Price: <span class="text-slate-800 font-bold">$${med.price}</span></div>
                </div>
            </div>
            <div>
                <div class="mb-2">
                    ${med.rx ? 
                        `<span class="text-[9px] font-semibold text-red-500 bg-red-50 border border-red-100 px-2 py-0.5 rounded-md block text-center">Prescription Required</span>` : 
                        `<span class="text-[9px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md block text-center">No Prescription Needed</span>`
                    }
                </div>
                <button onclick="addToCart(${med.id})" class="w-full bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold py-1.5 rounded-lg flex items-center justify-center gap-1 transition-colors">
                    <i data-lucide="shopping-cart" class="w-3 h-3"></i> Add to Cart
                </button>
            </div>
        </div>
    `).join('');
    lucide.createIcons();
}

function renderCart() {
    const container = document.getElementById('cart-items-list');
    
    if (currentCart.length === 0) {
        container.innerHTML = `
            <div class="flex flex-col items-center justify-center py-12 text-slate-400">
                <i data-lucide="shopping-bag" class="w-8 h-8 mb-2 stroke-1.5"></i>
                <p class="text-xs">Your cart is empty</p>
            </div>
        `;
        updateCartTotals(0, 0);
        lucide.createIcons();
        return;
    }

    container.innerHTML = currentCart.map(item => `
        <div class="flex gap-3 items-center justify-between pt-3">
            <div class="flex gap-2 items-center min-w-0 flex-1">
                <div class="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 flex-shrink-0">
                    <i data-lucide="pill" class="w-4 h-4"></i>
                </div>
                <div class="min-w-0">
                    <h5 class="text-xs font-bold text-slate-800 truncate">${item.name}</h5>
                    <span class="text-[10px] text-slate-400">$${item.price} each</span>
                </div>
            </div>
            <div class="flex items-center gap-2">
                <div class="flex items-center border border-slate-200 rounded-md bg-slate-50">
                    <button onclick="updateQty(${item.id}, -1)" class="px-1.5 py-0.5 text-slate-500 hover:bg-slate-200 rounded-l-md text-xs font-bold">-</button>
                    <span class="px-1.5 text-xs font-bold text-slate-700 min-w-[12px] text-center">${item.qty}</span>
                    <button onclick="updateQty(${item.id}, 1)" class="px-1.5 py-0.5 text-slate-500 hover:bg-slate-200 rounded-r-md text-xs font-bold">+</button>
                </div>
                <div class="text-right min-w-[45px]">
                    <span class="text-xs font-bold text-slate-800">$${(item.price * item.qty).toFixed(2)}</span>
                </div>
            </div>
        </div>
    `).join('');

    const subtotal = currentCart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const deliveryFee = subtotal > 0 ? 2.00 : 0;
    updateCartTotals(subtotal, deliveryFee);
    lucide.createIcons();
}

function addToCart(productId) {
    if (!isUserLoggedIn) {
        alert('Please login or sign up first to purchase medicines.');
        return;
    }
    const product = medicines.find(m => m.id === productId);
    if (!product) return;

    const existing = currentCart.find(item => item.id === productId);
    if (existing) {
        existing.qty += 1;
    } else {
        currentCart.push({ ...product, qty: 1 });
    }

    if (product.rx && !rxUploaded) {
        const prescriptionBox = document.getElementById('prescription-box');
        prescriptionBox.classList.remove('bg-blue-50/50', 'border-blue-200');
        prescriptionBox.classList.add('bg-red-50', 'border-red-300', 'animate-pulse');
        setTimeout(() => prescriptionBox.classList.remove('animate-pulse'), 1000);
    }

    renderCart();
}

function toggleAuthMode(mode) {
    const loginForm = document.getElementById('login-state-form');
    const signupForm = document.getElementById('signup-state-form');
    
    if (mode === 'signup') {
        loginForm.classList.add('hidden');
        signupForm.classList.remove('hidden');
    } else {
        signupForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
    }
    lucide.createIcons();
}

function updateQty(productId, change) {
    const item = currentCart.find(i => i.id === productId);
    if (!item) return;

    item.qty += change;
    if (item.qty <= 0) {
        currentCart = currentCart.filter(i => i.id !== productId);
    }
    renderCart();
}

function clearCart() {
    currentCart = [];
    renderCart();
}

document.getElementById('inline-search').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderProducts();
});
document.getElementById('global-search').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    document.getElementById('inline-search').value = searchQuery;
    renderProducts();
});

function updateCartTotals(subtotal, delivery) {
    const total = subtotal + delivery;
    const totalItems = currentCart.reduce((acc, item) => acc + item.qty, 0);

    document.getElementById('cart-subtotal').innerText = `$${subtotal.toFixed(2)}`;
    document.getElementById('cart-delivery').innerText = `$${delivery.toFixed(2)}`;
    document.getElementById('cart-total').innerText = `$${total.toFixed(2)}`;
    document.getElementById('cart-title-count').innerText = totalItems;
    
    document.getElementById('nav-cart-count').innerText = totalItems;
    document.getElementById('nav-cart-total').innerText = `$${total.toFixed(2)}`;

    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn){
        if(totalItems===0){
            checkoutBtn.disabled=true;
            checkoutBtn.classList.add('opacity-50','cursor-not-allowed');
        }else{
            checkoutBtn.disabled=false;
            checkoutBtn.classList.remove('opacity-50','cursor-not-allowed');
        }
    }
}

function selectCategory(categoryName) {
    activeCategory = categoryName;
    renderCategories();
    renderProducts();
}

function simulateRxUpload() {
    if (!isUserLoggedIn) {
        alert('Please login before uploading a prescription.');
        return;
    }
    document.getElementById('rx-file').click();
}

function handlePrescriptionFile(event){
    const file=event.target.files[0];
    if(!file) return;

    const btn=document.getElementById('rx-upload-btn');
    const iconBox=document.getElementById('prescription-icon-box');
    const boxTitle=document.getElementById('rx-box-title');
    const boxDesc=document.getElementById('rx-box-desc');
    const boxContainer=document.getElementById('prescription-box');

    btn.disabled=true;
    btn.innerHTML='Processing...';

    setTimeout(()=>{
        rxUploaded=true;
        boxContainer.className="bg-emerald-50 p-5 rounded-2xl border border-solid border-emerald-300 flex items-center gap-4 transition-all duration-300";
        iconBox.className="p-2 bg-emerald-100 text-emerald-600 rounded-xl";
        iconBox.innerHTML='<i data-lucide="check-circle-2" class="w-6 h-6"></i>';
        boxTitle.innerText="Prescription Uploaded";
        boxTitle.className="text-xs font-bold text-emerald-800";
        boxDesc.innerText="Selected File: "+file.name;
        boxDesc.className="text-[10px] text-emerald-600 mb-2";
        btn.className="bg-emerald-600 text-white font-semibold text-[11px] px-3 py-1.5 rounded-lg flex items-center gap-1 opacity-70 cursor-not-allowed";
        btn.innerHTML='<i data-lucide="check" class="w-3.5 h-3.5"></i> Uploaded';
        lucide.createIcons();
    },800);
}

function activateUserProfileWidget(userName) {
    const initials = userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    const widget = document.getElementById('login-widget-container');
    widget.innerHTML = `
        <div class="text-center py-2 animate-fade-in">
            <div class="w-16 h-16 bg-blue-100 text-blue-600 rounded-full mx-auto flex items-center justify-center font-bold text-xl mb-3 border-2 border-blue-200">
                ${initials}
            </div>
            <h4 class="text-sm font-bold text-slate-800">${userName}</h4>
            <p class="text-[11px] text-slate-400 mb-4">Patient Profile Tier verified</p>
            <div class="border-t border-slate-100 pt-3 flex justify-between items-center text-xs">
                <span class="text-slate-400">Status: <span class="text-emerald-500 font-semibold">Online</span></span>
                <button onclick="handleLogoutSim()" class="text-red-500 hover:underline font-medium">Log Out</button>
            </div>
        </div>
    `;
    document.getElementById('nav-avatar').className = "w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs";
    document.getElementById('nav-avatar').innerText = initials;
}

function handleLoginSim(e) {
    e.preventDefault();
    const btn = document.getElementById('login-btn');
    const inputVal = document.getElementById('login-user-input').value.trim();
    let userName = inputVal.includes('@') ? inputVal.split('@')[0] : inputVal;
    if (!userName) userName = "Guest Resident";

    btn.innerHTML = `<span class="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>`;
    
    setTimeout(() => {
        isUserLoggedIn = true;
        activateUserProfileWidget(userName);
    }, 800);
}

function handleSignUpSim(e) {
    e.preventDefault();
    const btn = document.getElementById('signup-btn');
    const userName = document.getElementById('signup-name-input').value.trim() || "New User";

    btn.innerHTML = `<span class="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>`;
    
    setTimeout(() => {
        isUserLoggedIn = true;
        activateUserProfileWidget(userName);
    }, 1000);
}

function handleLogoutSim() {
    isUserLoggedIn = false;
    rxUploaded = false;
    window.location.reload(); 
}

function openModal(id) {
    const el = document.getElementById(id);
    el.classList.remove('hidden');
    setTimeout(() => {
        el.classList.remove('opacity-0');
        el.querySelector('.transform').classList.remove('scale-95');
    }, 10);
}

function closeModal(id) {
    const el = document.getElementById(id);
    el.classList.add('opacity-0');
    el.querySelector('.transform').classList.add('scale-95');
    setTimeout(() => el.classList.add('hidden'), 300);
}

function simulateCheckout() {
    if (!isUserLoggedIn) {
        alert('Please login or sign up before proceeding to checkout.');
        return;
    }
    if(currentCart.length === 0) {
        alert('Your shopping cart is empty!');
        return;
    }

    const containsRxItem = currentCart.some(item => item.rx);
    if (containsRxItem && !rxUploaded) {
        alert('Action Denied: Your cart contains items requiring an authorized prescription script upload.');
        return;
    }

    document.getElementById('modal-total-value').innerText = document.getElementById('cart-total').innerText;
    
    document.getElementById('checkout-step-loading').classList.remove('hidden');
    document.getElementById('checkout-step-success').classList.add('hidden');
    document.getElementById('success-checkmark').classList.add('scale-0');
    
    openModal('checkout-modal');

    setTimeout(() => {
        document.getElementById('checkout-step-loading').classList.add('hidden');
        document.getElementById('checkout-step-success').classList.remove('hidden');
        setTimeout(() => {
            document.getElementById('success-checkmark').classList.remove('scale-0');
        }, 50);
        clearCart();
    }, 2500);
}

document.addEventListener('DOMContentLoaded', () => {
    renderCategories();
    renderProducts();
    renderCart();
});