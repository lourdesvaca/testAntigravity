// Inicializando Supabase con las credenciales seguras de config.js
const supabase = window.supabase.createClient(config.SUPABASE_URL, config.SUPABASE_KEY);

// *** MUY IMPORTANTE *** 
// Cambia esto por el nombre exacto de tu tabla en Supabase
const TABLE_NAME = 'productos';

// Variable donde guardaremos la información de la base de datos
let products = [];

// Elementos del DOM
const productsGrid = document.getElementById('products-grid');
const productDetailContainer = document.getElementById('product-detail-container');
const homeView = document.getElementById('home-view');
const detailView = document.getElementById('detail-view');

// Inicializar la aplicación
async function init() {
    productsGrid.innerHTML = '<p style="text-align:center; width:100%; grid-column: 1 / -1; font-size: 1.2rem; color: var(--text-muted);">Cargando flores maravillosas...</p>';
    await fetchProducts();
    renderProducts();
}

// Obtener datos desde Supabase
async function fetchProducts() {
    try {
        const { data, error } = await supabase
            .from(TABLE_NAME)
            .select('*');

        if (error) {
            console.error('Error al conectar con Supabase:', error.message);
            productsGrid.innerHTML = `<div style="text-align:center; grid-column: 1 / -1; color: var(--primary-color);">
                <h3>Hubo un problema al cargar los datos.</h3>
                <p>Asegúrate de que la tabla <b>${TABLE_NAME}</b> exista en Supabase y tenga permisos de lectura pública (RLS desactivado o políticas correctas).</p>
            </div>`;
            return;
        }

        if (data && data.length > 0) {
            // Mapeamos los datos de Supabase intentando adivinar los nombres de tus columnas
            // Puedes ajustar esto si tus columnas en base de datos se llaman diferente
            products = data.map(item => {
                // Para las etiquetas (arreglo de strings). Si viene como string separado por comas, lo convertimos
                let flowerList = item.flower_names || item.flores || item.nombres_flores || "Rosas";
                if (typeof flowerList === 'string') {
                    flowerList = flowerList.split(',').map(f => f.trim());
                }

                return {
                    id: item.id,
                    name: item.name || item.nombre || 'Arreglo Floral Especial',
                    description: item.description || item.descripcion || 'Sin descripción disponible para este hermoso arreglo.',
                    price: item.price || item.precio || 0,
                    image: item.image || item.imagen || item.url_imagen || "https://images.unsplash.com/photo-1562690868-60bbe7293e94?auto=format&fit=crop&w=800&q=80",
                    details: {
                        quantity: item.quantity || item.cantidad || item.cantidad_flores || 12,
                        flowerNames: Array.isArray(flowerList) ? flowerList : [flowerList],
                    }
                };
            });
        }
    } catch (err) {
        console.error('Excepción al traer datos:', err);
    }
}

// Utilidad para formatear precio
const formatPrice = (price) => {
    // Cambiar la moneda (BOB, USD, MXN, etc.) según lo que necesites
    return new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(price);
};

// Renderizar la cuadrícula de productos
function renderProducts() {
    if (products.length === 0 && !productsGrid.innerHTML.includes('problema')) {
        productsGrid.innerHTML = '<p style="text-align:center; width:100%; grid-column: 1 / -1;">No hay productos disponibles por ahora. ¡Agrega registros en tu tabla de Supabase!</p>';
        return;
    }

    productsGrid.innerHTML = ''; // Limpiar contenido actual

    products.forEach(product => {
        const card = document.createElement('article');
        card.className = 'product-card';
        card.onclick = () => showProductDetail(product.id);

        card.innerHTML = `
            <div class="product-img-container">
                <img src="${product.image}" alt="${product.name}" class="product-img" loading="lazy">
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-desc">${product.description}</p>
                <div class="product-price">${formatPrice(product.price)}</div>
            </div>
        `;

        productsGrid.appendChild(card);
    });
}

// Mostrar vista de detalles del producto
function showProductDetail(productId) {
    const product = (supabase.from('productos').select('*'));
    //products.find(p => p.id === productId);

    if (!product) return;

    // Generar HTML para las etiquetas de flores
    const flowerTagsHtml = product.details.flowerNames
        .map(flower => `<span class="flower-tag">${flower}</span>`)
        .join('');

    productDetailContainer.innerHTML = `
        <div class="detail-img-col">
            <img src="${product.image}" alt="${product.name}" class="detail-img">
        </div>
        <div class="detail-info-col">
            <h2 class="detail-title">${product.name}</h2>
            <div class="detail-price">${formatPrice(product.price)}</div>
            
            <div class="detail-specs">
                <div class="spec-item">
                    <span class="spec-label">Descripción:</span>
                    <span class="spec-value">${product.description}</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Cantidad de flores:</span>
                    <span class="spec-value">${product.details.quantity} unidades</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Flores que contiene:</span>
                    <div class="flower-tags">
                        ${flowerTagsHtml}
                    </div>
                </div>
            </div>
            
            <button class="buy-btn" onclick="alert('¡Has agregado ${product.name} a tu carrito!')">
                Comprar ahora
            </button>
        </div>
    `;

    // Cambiar de vista
    homeView.classList.remove('active');
    homeView.classList.add('hidden');
    detailView.classList.remove('hidden');
    detailView.classList.add('active');

    // Mover barra de scroll arriba
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Volver a la vista principal
function showHome() {
    detailView.classList.remove('active');
    detailView.classList.add('hidden');
    homeView.classList.remove('hidden');
    homeView.classList.add('active');
}

// Ejecutar init al cargar el DOM
document.addEventListener('DOMContentLoaded', init);
