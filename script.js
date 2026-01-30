let allProducts = []; // Lưu trữ dữ liệu gốc từ API
let filteredProducts = []; // Dữ liệu sau khi filter/sort
let currentPage = 1;
let rowsPerPage = 5;

// 1. Hàm GET ALL dữ liệu
async function getAllProducts() {
    try {
        const response = await fetch('https://api.escuelajs.co/api/v1/products');
        allProducts = await response.json();
        filteredProducts = [...allProducts];
        renderTable();
    } catch (error) {
        console.error("Lỗi khi lấy dữ liệu:", error);
    }
}

// 2. Hàm hiển thị bảng
function renderTable() {
    const tbody = document.getElementById('productBody');
    tbody.innerHTML = '';

    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const paginatedItems = filteredProducts.slice(start, end);

    paginatedItems.forEach(product => {
        // Bước 1: Xử lý chuỗi URL bị lỗi định dạng từ API (loại bỏ [, ], ")
        const cleanImages = product.images.map(img => {
            return img.replace(/[\[\]\" ]/g, ""); 
        });

        // Bước 2: Tạo HTML cho hình ảnh với xử lý onerror
        // Nếu ảnh lỗi, nó sẽ tự động đổi sang link ảnh mặc định của Unsplash
        const imagesHtml = product.images.map(img => {
            // 1. Làm sạch chuỗi: Loại bỏ các ký tự [ ] " và khoảng trắng dư thừa
            let cleanUrl = img.replace(/[\[\]\" ]/g, "");

            // 2. Trả về thẻ img với xử lý lỗi ảnh
            return `
                <img src="${cleanUrl}" 
                    alt="${product.title}" 
                    style="width:80px; height:80px; object-fit:cover; margin:2px;"
                    onerror="this.onerror=null; this.src='https://placehold.co/80x80?text=No+Image';">
            `;
        }).join('');
        const row = `<tr>
            <td>${product.id}</td>
            <td class="img-container">${imagesHtml}</td>
            <td>${product.title}</td>
            <td>${product.price}</td>
            <td>${product.description.substring(0, 50)}...</td>
        </tr>`;
        tbody.innerHTML += row;
    });

    renderPagination();
}

// 3. Tìm kiếm onChange
function handleSearch() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    filteredProducts = allProducts.filter(p => 
        p.title.toLowerCase().includes(searchTerm)
    );
    currentPage = 1; // Reset về trang 1
    renderTable();
}

// 4. Sắp xếp
function handleSort() {
    const sortBy = document.getElementById('sortSelect').value;
    
    if (sortBy === 'price-asc') filteredProducts.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') filteredProducts.sort((a, b) => b.price - a.price);
    else if (sortBy === 'title-asc') filteredProducts.sort((a, b) => a.title.localeCompare(b.title));
    else if (sortBy === 'title-desc') filteredProducts.sort((a, b) => b.title.localeCompare(a.title));
    
    renderTable();
}

// 5. Thay đổi số lượng hiển thị
function handleLimitChange() {
    rowsPerPage = parseInt(document.getElementById('limitSelect').value);
    currentPage = 1;
    renderTable();
}

// 6. Phân trang
function renderPagination() {
    const pageCount = Math.ceil(filteredProducts.length / rowsPerPage);
    const paginationContainer = document.getElementById('pagination');
    paginationContainer.innerHTML = '';

    for (let i = 1; i <= pageCount; i++) {
        const btn = document.createElement('button');
        btn.innerText = i;
        if (i === currentPage) btn.style.backgroundColor = '#4CAF50';
        
        btn.onclick = () => {
            currentPage = i;
            renderTable();
        };
        paginationContainer.appendChild(btn);
    }
}

// Khởi chạy
getAllProducts();