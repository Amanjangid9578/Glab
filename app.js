// We start with an empty array. It will fill up when we fetch the JSON.
let products = []; 

// DOM Elements (Keep these exactly the same as before)
const productGrid = document.getElementById('product-grid');
const filterBtns = document.querySelectorAll('.filter-btn');
const homeView = document.getElementById('home-view');
const detailView = document.getElementById('detail-view');
const backBtn = document.getElementById('back-btn');
const menuBtn = document.getElementById('menu-btn');
const sidebar = document.getElementById('sidebar');

// --- NEW FETCH LOGIC ---
async function loadProducts() {
    try {
        const response = await fetch('products.json');
        if (!response.ok) throw new Error("File not found! Are you running a local server?");
        
        products = await response.json();
        renderGrid(); // Only render AFTER we have the data
    } catch (error) {
        console.error("Buddy, you broke it:", error);
        productGrid.innerHTML = `<p style="color:red; text-align:center;">Failed to load products. Did you open this via a local server?</p>`;
    }
}

// Render Grid (Keep exactly the same as before)
function renderGrid(filterType = 'all') {
    productGrid.innerHTML = ''; 

    const filteredProducts = filterType === 'all' 
        ? products 
        : products.filter(p => p.type === filterType);

    filteredProducts.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.onclick = () => openDetails(product.id);
        
        card.innerHTML = `
            ${product.headline ? `<span class="badge">${product.headline}</span>` : ''}
            <img src="${product.image}" alt="${product.title}" class="card-img">
            <div class="card-info">
                <h3>${product.title}</h3>
                <p>${product.type === 'ebook' ? 'Ebook' : 'Video Course'} • ${product.pages}</p>
                <div class="card-price">${product.price}</div>
            </div>
        `;
        productGrid.appendChild(card);
    });
}

// Open Detail View (Keep exactly the same as before)
function openDetails(id) {
    const product = products.find(p => p.id === id);
    if(!product) return;

    document.getElementById('detail-img').src = product.image;
    document.getElementById('detail-title').innerText = product.title;
    document.getElementById('detail-price').innerText = product.price;
    document.getElementById('detail-rating').innerText = product.rating;
    document.getElementById('detail-pages').innerText = product.pages;
    document.getElementById('checkout-btn').href = product.checkoutLink;
    
    const badge = document.getElementById('detail-badge');
    if(product.headline) {
        badge.innerText = product.headline;
        badge.style.display = 'block';
    } else {
        badge.style.display = 'none';
    }

    homeView.classList.remove('active');
    detailView.classList.add('active');
    window.scrollTo(0,0);
}

// Event Listeners (Keep exactly the same as before)
backBtn.addEventListener('click', () => {
    detailView.classList.remove('active');
    homeView.classList.add('active');
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        renderGrid(e.target.dataset.filter);
    });
});

menuBtn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
});

document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768) {
        if (!sidebar.contains(e.target) && !menuBtn.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    }
});

// START THE ENGINE
// Instead of calling renderGrid() directly, we call loadProducts()
loadProducts();