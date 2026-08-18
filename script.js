pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';

// بيانات الدخول والتخزين المحلي
const ADMIN_USER = "admin";
const ADMIN_PASS = "1234"; // يمكنك تغيير كلمة السر
let isAdmin = false;

let products = JSON.parse(localStorage.getItem('my_store_products')) || [
    {
        id: 1,
        title: "كتاب تعلم JavaScript كامل",
        price: "120",
        description: "دليل شامل لشرح البرمجة بلغة جافاسكريبت للمبتدئين.",
        isBook: true,
        pdfUrl: "https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf",
        startPage: 1,
        endPage: 3
    }
];

// إدارة تسجيل الدخول
function openLogin() {
    if (isAdmin) {
        // تسجيل الخروج
        isAdmin = false;
        document.getElementById('admin-menu-btn').classList.add('hidden');
        document.getElementById('user-badge').innerHTML = '<span>وضع الزائر</span>';
        document.getElementById('auth-btn').innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> تسجيل دخول الأدمن';
        showPage('store');
        alert("تم تسجيل الخروج بنجاح.");
    } else {
        document.getElementById('login-overlay').classList.remove('hidden');
    }
}

function closeLogin() {
    document.getElementById('login-overlay').classList.add('hidden');
}

document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    if (user === ADMIN_USER && pass === ADMIN_PASS) {
        isAdmin = true;
        closeLogin();
        document.getElementById('admin-menu-btn').classList.remove('hidden');
        document.getElementById('user-badge').innerHTML = '<span style="color:#6366f1">🛡️ الأدمن الحالي</span>';
        document.getElementById('auth-btn').innerHTML = '<i class="fa-solid fa-right-from-bracket"></i> تسجيل الخروج';
        alert("تم الدخول بنجاح كـ الأدمن!");
        showPage('admin');
    } else {
        alert("اسم المستخدم أو كلمة السر غير صحيحة!");
    }
});

// التنقل بين الصفحات
function showPage(pageName) {
    document.getElementById('store-page').classList.add('hidden');
    document.getElementById('admin-page').classList.add('hidden');

    if (pageName === 'store') {
        document.getElementById('store-page').classList.remove('hidden');
    } else if (pageName === 'admin' && isAdmin) {
        document.getElementById('admin-page').classList.remove('hidden');
    }
}

function toggleBookInputs() {
    const isBook = document.getElementById('is-book').checked;
    document.getElementById('book-inputs').classList.toggle('hidden', !isBook);
}

// حفظ المنتج الجديد
document.getElementById('product-form').addEventListener('submit', function(e) {
    e.preventDefault();

    const newProduct = {
        id: Date.now(),
        title: document.getElementById('title').value,
        price: document.getElementById('price').value,
        description: document.getElementById('description').value,
        isBook: document.getElementById('is-book').checked,
        pdfUrl: document.getElementById('pdf-url').value,
        startPage: parseInt(document.getElementById('start-page').value) || 1,
        endPage: parseInt(document.getElementById('end-page').value) || 5
    };

    products.push(newProduct);
    localStorage.setItem('my_store_products', JSON.stringify(products));
    
    alert("تم نشر المنتج بنجاح!");
    this.reset();
    toggleBookInputs();
    renderProducts();
    showPage('store');
});

// عرض المنتجات
function renderProducts(items = products) {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = '';

    if (items.length === 0) {
        grid.innerHTML = '<p style="color:var(--text-muted)">لا توجد منتجات حالياً.</p>';
        return;
    }

    items.forEach(p => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div>
                <h3>${p.title}</h3>
                <p>${p.description}</p>
            </div>
            <div>
                <div class="price">${p.price} ج.م</div>
                ${p.isBook ? `<button class="btn-primary" onclick="previewPdf('${p.pdfUrl}', ${p.startPage}, ${p.endPage}, '${p.title}')"><i class="fa-solid fa-eye"></i> معاينة (${p.startPage} - ${p.endPage})</button>` : ''}
            </div>
        `;
        grid.appendChild(card);
    });
}

// البحث
function searchProducts() {
    const query = document.getElementById('search-input').value.toLowerCase();
    const filtered = products.filter(p => p.title.toLowerCase().includes(query) || p.description.toLowerCase().includes(query));
    renderProducts(filtered);
}

// معاينة PDF
async function previewPdf(url, startPage, endPage, title) {
    if (!url) return alert("لا يوجد رابط PDF متاح لهذا الكتاب");

    document.getElementById('modal-title').innerText = `معاينة: ${title}`;
    const container = document.getElementById('pdf-viewer-container');
    container.innerHTML = '<p style="color:white; text-align:center;">جاري تحميل الصفحات...</p>';
    document.getElementById('pdf-modal').classList.remove('hidden');

    try {
        const loadingTask = pdfjsLib.getDocument(url);
        const pdf = await loadingTask.promise;
        container.innerHTML = '';

        for (let pageNum = startPage; pageNum <= endPage && pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const viewport = page.getViewport({ scale: 1.2 });
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            await page.render({ canvasContext: context, viewport: viewport }).promise;
            container.appendChild(canvas);
        }
    } catch (error) {
        container.innerHTML = '<p style="color:red; text-align:center;">حدث خطأ في تحميل ملف الـ PDF.</p>';
    }
}

function closePdfModal() {
    document.getElementById('pdf-modal').classList.add('hidden');
}

// البدء
closeLogin();
renderProducts();