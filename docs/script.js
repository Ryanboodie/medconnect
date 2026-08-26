// State management
let selectedDoctorName = '';
let cart = [];

// Medicine Database by Category
const medicineDatabase = {
    'Allergy': [
        { name: 'Claritin (Loratadine) 10mg', price: 15.99 },
        { name: 'Zyrtec (Cetirizine) 10mg', price: 18.99 },
        { name: 'Allegra (Fexofenadine) 180mg', price: 19.99 },
        { name: 'Benadryl (Diphenhydramine) 25mg', price: 12.99 },
        { name: 'Flonase Nasal Spray', price: 22.99 }
    ],
    'Cold and Flu': [
        { name: 'Tylenol Cold & Flu Severe', price: 12.99 },
        { name: 'DayQuil Cold & Flu', price: 14.99 },
        { name: 'NyQuil Cold & Flu', price: 14.99 },
        { name: 'Mucinex DM', price: 16.99 },
        { name: 'Sudafed PE Congestion Relief', price: 11.99 }
    ],
    'Pain Relief': [
        { name: 'Advil (Ibuprofen) 200mg', price: 9.99 },
        { name: 'Tylenol (Acetaminophen) 500mg', price: 10.99 },
        { name: 'Aleve (Naproxen) 220mg', price: 11.99 },
        { name: 'Aspirin 325mg', price: 7.99 },
        { name: 'Excedrin Migraine', price: 13.99 }
    ],
    'Digestive': [
        { name: 'Tums Antacid Tablets', price: 8.99 },
        { name: 'Pepto-Bismol', price: 9.99 },
        { name: 'Imodium A-D', price: 11.99 },
        { name: 'Prilosec OTC (Omeprazole)', price: 19.99 },
        { name: 'Gas-X Extra Strength', price: 10.99 }
    ],
    'Sleep Aids': [
        { name: 'Melatonin 5mg', price: 8.99 },
        { name: 'ZzzQuil Sleep Aid', price: 12.99 },
        { name: 'Unisom SleepTabs', price: 11.99 },
        { name: 'Nature Made Melatonin 10mg', price: 10.99 },
        { name: 'Simply Sleep (Diphenhydramine)', price: 9.99 }
    ],
    'COVID Tests': [
        { name: 'BinaxNOW COVID-19 Test (2-pack)', price: 23.99 },
        { name: 'FlowFlex COVID-19 Test', price: 19.99 },
        { name: 'iHealth COVID-19 Test (2-pack)', price: 24.99 },
        { name: 'QuickVue At-Home COVID Test', price: 21.99 },
        { name: 'On/Go COVID-19 Test (2-pack)', price: 22.99 }
    ],
    'First Aid': [
        { name: 'Band-Aid Variety Pack', price: 7.99 },
        { name: 'Neosporin Antibiotic Ointment', price: 9.99 },
        { name: 'Hydrogen Peroxide 16oz', price: 4.99 },
        { name: 'Gauze Pads & Medical Tape', price: 8.99 },
        { name: 'First Aid Kit Complete', price: 24.99 }
    ],
    'Foot Care': [
        { name: "Dr. Scholl's Insoles", price: 14.99 },
        { name: 'Lotrimin AF Antifungal Cream', price: 12.99 },
        { name: 'Gold Bond Foot Powder', price: 9.99 },
        { name: 'Compeed Blister Cushions', price: 11.99 },
        { name: 'O\'Keeffe\'s Healthy Feet Cream', price: 8.99 }
    ],
    'Braces': [
        { name: 'ACE Knee Brace Adjustable', price: 19.99 },
        { name: 'Mueller Wrist Brace', price: 16.99 },
        { name: 'Futuro Ankle Support', price: 18.99 },
        { name: 'ACE Elbow Brace', price: 17.99 },
        { name: 'Back Support Belt', price: 24.99 }
    ],
    'Stop Smoking': [
        { name: 'Nicorette Gum 2mg (110 pieces)', price: 49.99 },
        { name: 'Nicorette Lozenge 2mg', price: 44.99 },
        { name: 'Nicoderm CQ Patches Step 1', price: 52.99 },
        { name: 'Nicorette Mini Lozenge 4mg', price: 46.99 },
        { name: 'Habitrol Nicotine Patch', price: 48.99 }
    ]
};

// Screen navigation
function showScreen(screenId) {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => screen.classList.remove('active'));
    
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
        window.scrollTo(0, 0);
    }
}

// Doctor Selection
function selectDoctor(element, doctorName) {
    document.querySelectorAll('.doctor-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    element.classList.add('selected');
    selectedDoctorName = doctorName;
    
    document.getElementById('proceed-payment-btn').style.display = 'flex';
}

// Payment Selection
function selectPayment(element) {
    document.querySelectorAll('.payment-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    element.classList.add('selected');
}

// Process Payment
function processPayment() {
    document.getElementById('selected-doctor-name').textContent = selectedDoctorName || 'Dr. Ngabo Nzigira';
    
    const btn = event.target;
    btn.innerHTML = '⏳ Processing...';
    btn.disabled = true;

    setTimeout(() => {
        showScreen('doctor-on-way');
    }, 1500);
}

// Medicine category display
function showMedicineCategory(category) {
    const medicines = medicineDatabase[category] || [];
    const listContainer = document.getElementById('medicines-list');
    const titleElement = document.getElementById('category-title');
    
    titleElement.textContent = category;
    listContainer.innerHTML = '';

    medicines.forEach(medicine => {
        const medicineCard = document.createElement('div');
        medicineCard.style.cssText = 'background: white; border-radius: 20px; padding: 24px; box-shadow: var(--shadow); border: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;';
        medicineCard.innerHTML = `
            <div style="flex: 1;">
                <h4 style="font-size: 18px; font-weight: 700; color: var(--text-dark); margin-bottom: 4px;">${medicine.name}</h4>
                <p style="color: var(--secondary-blue); font-size: 18px; font-weight: 700; margin-top: 8px;">$${medicine.price.toFixed(2)}</p>
            </div>
            <button class="btn btn-primary" onclick="addToCart('${medicine.name}', ${medicine.price})">Add to Cart</button>
        `;
        listContainer.appendChild(medicineCard);
    });

    showScreen('pharmacy-medicines');
}

// Cart management
function addToCart(itemName, price) {
    cart.push({ name: itemName, price: price });
    const btn = event.target;
    const originalText = btn.innerHTML;
    btn.innerHTML = '✓ Added';
    btn.style.background = 'var(--success)';
    
    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.background = '';
    }, 1000);
    
    updateCart();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCart();
}

function updateCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    const subtotalElement = document.getElementById('cart-subtotal');
    const totalElement = document.getElementById('cart-total');
    const paymentItemsElement = document.getElementById('payment-items');
    const paymentTotalElement = document.getElementById('payment-total');

    if (cartItemsContainer) {
        cartItemsContainer.innerHTML = '';
        let subtotal = 0;
        
        cart.forEach((item, index) => {
            subtotal += item.price;

            const cartItem = document.createElement('div');
            cartItem.style.cssText = 'background: white; border-radius: 20px; padding: 24px; box-shadow: var(--shadow); border: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;';
            cartItem.innerHTML = `
                <div style="flex: 1;">
                    <h4 style="font-size: 18px; font-weight: 700; color: var(--text-dark); margin-bottom: 4px;">${item.name}</h4>
                    <p style="color: var(--text-light); font-size: 16px;">$${item.price.toFixed(2)}</p>
                </div>
                <button class="btn" style="background: var(--danger); color: white;" onclick="removeFromCart(${index})">Remove</button>
            `;
            cartItemsContainer.appendChild(cartItem);
        });

        const deliveryFee = 5.00;
        const total = subtotal + deliveryFee;

        if (subtotalElement) subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
        if (totalElement) totalElement.textContent = `$${total.toFixed(2)}`;

        if (paymentItemsElement) {
            const serviceFee = 2.00;
            const paymentTotal = subtotal + deliveryFee + serviceFee;
            paymentItemsElement.textContent = `$${subtotal.toFixed(2)}`;
            if (paymentTotalElement) paymentTotalElement.textContent = `$${paymentTotal.toFixed(2)}`;
        }

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p style="text-align: center; color: var(--text-light); padding: 40px;">Your cart is empty</p>';
        }
    }
}

// Place Medicine Order
function placeMedicineOrder() {
    const btn = event.target;
    btn.innerHTML = '⏳ Processing Payment...';
    btn.disabled = true;

    setTimeout(() => {
        showScreen('medicine-tracking');
    }, 1500);
}

// Initialize notification click
document.querySelector('.notification-icon')?.addEventListener('click', () => {
    alert('You have 2 notifications:\n• Doctor is on the way\n• Prescription ready for pickup');
});

// Initialize profile click
document.querySelector('.profile-icon')?.addEventListener('click', () => {
    alert('Profile: Amirah\nLocation: Columbia University\nPlan: Premium');
});

// Initialize cart on page load
document.addEventListener('DOMContentLoaded', function() {
    updateCart();
});