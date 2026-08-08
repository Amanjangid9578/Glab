let products = []; 
let specialConfig = null;

// DOM Elements
const productGrid = document.getElementById('product-grid');
const filterBtns = document.querySelectorAll('.filter-btn');
const homeView = document.getElementById('home-view');
const detailView = document.getElementById('detail-view');
const backBtn = document.getElementById('back-btn');
const menuBtn = document.getElementById('menu-btn');
const sidebar = document.getElementById('sidebar');
const searchInput = document.getElementById('search-input'); // Your shiny new search bar

// State Variables
let currentFilter = 'all';
let searchQuery = '';

// Fetch Logic
async function loadProducts() {
    try {
        const [productsResponse, specialResponse] = await Promise.all([
            fetch('products.json'),
            fetch('special.json').catch(() => null)
        ]);

        if (!productsResponse.ok) throw new Error("File not found! Are you running a local server?");
        products = await productsResponse.json();

        if (specialResponse && specialResponse.ok) {
            const data = await specialResponse.json();
            specialConfig = Array.isArray(data) ? data : data.specialCodes || [];
        }

        renderGrid();
    } catch (error) {
        console.error("Buddy, you broke it:", error);
        productGrid.innerHTML = `<p style="color:red; text-align:center;">Failed to load products. Did you open this via a local server?</p>`;
    }
}

// Upgraded Render Grid (Handles Search + Filters)
// Upgraded Render Grid (Handles Search, Filters, and Notes)
function renderGrid() {
    productGrid.innerHTML = ''; 
    const normalizedQuery = searchQuery.trim().toUpperCase();

    const specialEntry = Array.isArray(specialConfig)
        ? specialConfig.find(codeEntry => codeEntry.code?.toUpperCase() === normalizedQuery)
        : null;

    if (specialEntry && specialEntry.link) {
        productGrid.innerHTML = `
            <div class="product-card special-card">
                <div class="card-info">
                    <h3>${specialEntry.title || 'Free Book Access'}</h3>
                    <p>${specialEntry.description || 'Tap below to access the special free files.'}</p>
                    <button class="access-files-btn" onclick="window.open('${specialEntry.link}', '_blank')">${specialEntry.label || 'ACCESS FILES'}</button>
                </div>
            </div>`;
        return;
    }

    // Filter by category AND search text
    const filteredProducts = products.filter(p => {
        const matchesCategory = currentFilter === 'all' || p.type === currentFilter;
        const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    // Show message if search fails
    if (filteredProducts.length === 0) {
        productGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted);">
                <i class="fas fa-search" style="font-size: 2rem; margin-bottom: 10px; opacity: 0.5;"></i>
                <p>No items found for "${searchQuery}". Try a different search!</p>
            </div>`;
        return;
    }

    // Render the actual cards
    filteredProducts.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.onclick = () => openDetails(product.id);
        
        // Figure out the correct label to display
       let typeLabel = 'Bundle'; // Default fallback
        if (product.type === 'ebook') typeLabel = 'Ebook';
        if (product.type === 'course') typeLabel = 'Video Course';
        if (product.type === 'notes') typeLabel = 'Notes';

        card.innerHTML = `
            ${product.headline ? `<span class="badge">${product.headline}</span>` : ''}
            <img src="${product.image}" alt="${product.title}" class="card-img">
            <div class="card-info">
                <h3>${product.title}</h3>
                <p>${typeLabel} • ${product.pages}</p>
                <div class="card-price">${product.price}</div>
            </div>
        `;
        productGrid.appendChild(card);
    });
}

// Open Detail View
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

// --- Event Listeners ---

// Listen to the search bar
searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value; 
    renderGrid(); 
});

// Back button logic
backBtn.addEventListener('click', () => {
    detailView.classList.remove('active');
    homeView.classList.add('active');
});

// Category filter buttons
filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        
        currentFilter = e.target.dataset.filter;
        renderGrid();
    });
});

// Mobile menu toggle
menuBtn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
});

// Close sidebar on mobile when clicking outside
document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768) {
        if (!sidebar.contains(e.target) && !menuBtn.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    }
});

// Start the engine
loadProducts();
