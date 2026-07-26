// LocalStorage'dan sepetteki ürün sayısını okur ve rozeti günceller
function updateGlobalCartBadge() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const badge = document.getElementById('global-cart-badge');
    
    if (badge) {
        badge.innerText = cart.length; // 0 ise doğrudan "0" yazar
        badge.style.display = 'inline-block'; // Sepet boş olsa da rozet her zaman görünür
        console.log("Sepet sayısı güncellendi:", cart.length);
    } else {
        console.warn("Rozet elementi (#global-cart-badge) henüz DOM'da bulunamadı.");
    }
}

// Bütün HTML sayfalarındaki "Sepete Ekle" butonlarının çağıracağı ortak fonksiyon
function sepeteEkle(ad, fiyat, resim) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.push({ name: ad, price: fiyat, img: resim });
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Anında rozet sayısını güncelle
    updateGlobalCartBadge();

    // Varsa ekrandaki bildirim kutusuna haber ver
    if (typeof showNotification === "function") {
        showNotification(`${ad} sepete eklendi!`, 'success');
    }
}

// Navbar'ı esnek dosya yolu kontrolüyle çekme
function loadNavbar() {
    const placeholder = document.getElementById('navbar-placeholder');
    
    // Sayfada navbar placeholder olmasa bile rozet güncellemesini çalıştır
    if (!placeholder) {
        updateGlobalCartBadge();
        return;
    }

    // Bulunduğun klasör derinliğine göre otomatik yol dener
    const pathsToTry = ['/navbar.html', '../navbar.html', './navbar.html'];

    async function fetchNavbar() {
        for (let path of pathsToTry) {
            try {
                let res = await fetch(path + '?v=' + new Date().getTime());
                if (res.ok) {
                    let html = await res.text();
                    placeholder.innerHTML = html;
                    
                    // Navbar HTML'i basıldıktan hemen sonra ve 50ms sonra rozeti güncelle
                    updateGlobalCartBadge();
                    setTimeout(updateGlobalCartBadge, 50);
                    return;
                }
            } catch (e) {
                // Sonraki yolu dene
            }
        }
        console.error("Navbar hiçbir yolda bulunamadı!");
    }

    fetchNavbar();
}

// Sayfa yüklendiğinde hem Navbar'ı yükle hem de rozeti tetikle
function init() {
    loadNavbar();
    updateGlobalCartBadge();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}