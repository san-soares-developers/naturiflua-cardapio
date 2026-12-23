// Número oficial do WhatsApp Naturiflua Pâtisserie (DDI + DDD + Número)
const WHATSAPP_NUMBER = "5511968949698";

// Catálogo com preços blindados pela Ficha Técnica
const products = [
    {
        id: 1,
        name: "Caixa 6 Brigadeiros Gourmet",
        weight: "90g (6 un de 15g) • Serve 1 a 2 pessoas",
        description: "Brigadeiros cremosos de chocolate nobre finalizados com granulado belga autêntico em caixa presenteável.",
        price: 20.00,
        image: "img/Brigadeiros Gourmet.jpg"
    },
    {
        id: 2,
        name: "Brownie Chocolatudo",
        weight: "Unidade • 95g • Serve 1 pessoa",
        description: "Casquinha craquelada crocante por fora e interior denso, úmido e intenso de chocolate meio amargo 54%.",
        price: 12.00,
        image: "img/Brownie.jpg"
    },
    {
        id: 3,
        name: "Cookie Estilo Americano",
        weight: "Unidade • 85g • Serve 1 pessoa",
        description: "Borda dourada crocante, miolo macio amanteigado com açúcar mascavo e gotas generosas de chocolate meio amargo.",
        price: 10.00,
        image: "img/Cookie.jpg"
    },
    {
        id: 4,
        name: "Palha Italiana Artesanal",
        weight: "Corte quadrado • 135g • Serve 1 a 2 pessoas",
        description: "Brigadeiro artesanal intenso intercalado com biscoito crocante e envolvido em leite em pó Ninho.",
        price: 13.00,
        image: "img/Palha Italiana.jpg"
    }
];
  
let cart = {};

function formatBRL(value) {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function renderProducts() {
    const grid = document.getElementById("products-grid");
    grid.innerHTML = products.map(prod => {
        const qty = cart[prod.id] || 0;
        return `
      <article class="product-card">
        <div class="product-img-box">
          <img src="${prod.image}" alt="${prod.name}">
        </div>
        <div class="product-info">
          <span class="product-weight">${prod.weight}</span>
          <h3 class="product-name">${prod.name}</h3>
          <p class="product-desc">${prod.description}</p>
          <div class="product-footer">
            <span class="product-price">${formatBRL(prod.price)}</span>
            <div class="qty-controls">
              ${qty > 0 ? `<button class="qty-btn" onclick="updateQty(${prod.id}, -1)">−</button>` : ""}
              ${qty > 0 ? `<span class="qty-value">${qty}</span>` : ""}
              <button class="qty-btn add" onclick="updateQty(${prod.id}, 1)">+</button>
            </div>
          </div>
        </div>
      </article>
    `;
    }).join("");
}

function updateQty(id, delta) {
    const nextQty = (cart[id] || 0) + delta;
    if (nextQty <= 0) {
        delete cart[id];
    } else {
        cart[id] = nextQty;
    }
    renderProducts();
    updateCartUI();
}

function updateCartUI() {
    const bar = document.getElementById("floating-cart-bar");
    const badge = document.getElementById("cart-count-badge");
    const totalEl = document.getElementById("cart-bar-total");
    const modalTotalEl = document.getElementById("modal-total-value");
    const itemsList = document.getElementById("cart-items-list");

    let totalItems = 0;
    let totalPrice = 0;
    let itemsHtml = "";

    products.forEach(prod => {
        const qty = cart[prod.id] || 0;
        if (qty > 0) {
            const sub = qty * prod.price;
            totalItems += qty;
            totalPrice += sub;
            itemsHtml += `
        <div class="cart-item-row">
          <span><strong>${qty}x</strong> ${prod.name}</span>
          <span>${formatBRL(sub)}</span>
        </div>
      `;
        }
    });

    if (totalItems > 0) {
        bar.style.display = "block";
        badge.textContent = `${totalItems} ${totalItems === 1 ? "item" : "itens"}`;
        totalEl.textContent = formatBRL(totalPrice);
        modalTotalEl.textContent = formatBRL(totalPrice);
        itemsList.innerHTML = itemsHtml;
    } else {
        bar.style.display = "none";
        document.getElementById("cart-modal").classList.remove("active");
    }
}

function toggleCartModal() {
    document.getElementById("cart-modal").classList.toggle("active");
}

function toggleAddressField() {
    const type = document.getElementById("delivery-type").value;
    const addressGroup = document.getElementById("address-group");
    addressGroup.style.display = type.includes("Entrega") ? "block" : "none";
}

function sendOrderToWhatsApp() {
    const name = document.getElementById("customer-name").value.trim();
    const delivery = document.getElementById("delivery-type").value;
    const address = document.getElementById("customer-address").value.trim();
    const payment = document.getElementById("payment-method").value;
    const notes = document.getElementById("order-notes").value.trim();
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const hh = String(now.getHours()).padStart(2, "0");
    const min = String(now.getMinutes()).padStart(2, "0");
    const orderCode = `NAT - ${dd}/${mm} - ${hh}:${min}*`;
    // Emojis representando doces, PARA SER USADO UM DIA EM PRODUÇÃO, 
    // MAS NÃO NO MOMENTO PARA NÃO POLUIR O PEDIDO DO CLIENTE 
    const emoji = "🌿🍫🍪🍰"; 
    
    if (!name) {
        alert("Por favor, informe o seu nome para identificarmos o pedido.");
        return;
    }

    if (delivery.includes("Entrega") && !address) {
        alert("Por favor, informe o endereço completo para entrega.");
        return;
    }

    let total = 0;
    let message = `*PEDIDO #${orderCode} — NATURIFLUA CONFEITARIA*\n\n`;
    message += `*Cliente:* ${name}\n`;
    message += `*Recebimento:* ${delivery}\n`;
    if (delivery.includes("Entrega")) {
        message += `*Endereço:* ${address}\n`;
    }
    message += `*Pagamento:* ${payment}\n\n`;
    message += `*Itens do Pedido:*\n`;

    products.forEach(prod => {
        const qty = cart[prod.id] || 0;
        if (qty > 0) {
            const sub = qty * prod.price;
            total += sub;
            message += `• ${qty}x ${prod.name} — ${formatBRL(sub)}\n`;
        }
    });

    message += `\n*Total dos Doces:* ${formatBRL(total)}`;
    if (delivery.includes("Entrega")) {
        message += ` _(+ taxa de entrega a combinar)_`;
    }
    if (notes) {
        message += `\n*Observações:* ${notes}`;
    }

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`, "_blank");
}

function updateCartUI() {
    const bar = document.getElementById("floating-cart-bar");
    const badge = document.getElementById("cart-count-badge");
    const navBadge = document.getElementById("nav-cart-badge");
    const totalEl = document.getElementById("cart-bar-total");
    const modalTotalEl = document.getElementById("modal-total-value");
    const itemsList = document.getElementById("cart-items-list");

    let totalItems = 0;
    let totalPrice = 0;
    let itemsHtml = "";

    products.forEach(prod => {
        const qty = cart[prod.id] || 0;
        if (qty > 0) {
            const sub = qty * prod.price;
            totalItems += qty;
            totalPrice += sub;
            itemsHtml += `
          <div class="cart-item-row">
            <span><strong>${qty}x</strong> ${prod.name}</span>
            <span>${formatBRL(sub)}</span>
          </div>
        `;
        }
    });

    navBadge.textContent = totalItems;

    if (totalItems > 0) {
        bar.style.display = "block";
        badge.textContent = `${totalItems} ${totalItems === 1 ? "item" : "itens"}`;
        totalEl.textContent = formatBRL(totalPrice);
        modalTotalEl.textContent = formatBRL(totalPrice);
        itemsList.innerHTML = itemsHtml;
    } else {
        bar.style.display = "none";
        document.getElementById("cart-modal").classList.remove("active");
    }
}

renderProducts();
