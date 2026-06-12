// Đợi toàn bộ giao diện HTML tải xong để tránh lỗi liệt nút bấm
document.addEventListener("DOMContentLoaded", function () {
    
    const memberForm = document.getElementById('memberForm');
    const memberList = document.getElementById('memberList');
    const exportBtn = document.getElementById('exportBtn');

    // ==========================================
    // 1. TÍNH NĂNG: THÊM HỘI VIÊN MỚI (HIỆN SANG BẢNG BÊN PHẢI)
    // ==========================================
    if (memberForm) {
        memberForm.addEventListener('submit', function (e) {
            // Chặn tuyệt đối việc load lại trang gây nhảy lên đầu trang
            e.preventDefault();

            // Lấy dữ liệu từ các ô nhập của Ben
            const fullName = document.getElementById('fullName').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const packageSelect = document.getElementById('package');
            const packageText = packageSelect.options[packageSelect.selectedIndex].text;
            const joinDate = document.getElementById('joinDate').value;

            if (!fullName || !phone || !joinDate) {
                alert("Ben ơi, nhập đầy đủ thông tin hội viên đã nhé!");
                return;
            }

            // Tự động tính Số Thứ Tự (STT) dựa trên số hàng đang có trong bảng
            const nextSTT = memberList.querySelectorAll('tr').length + 1;

            // Tạo cấu trúc hàng mới toanh để chèn vào bảng bên phải
            const newRow = document.createElement('tr');
            newRow.innerHTML = `
                <td>${nextSTT}</td>
                <td>${fullName}</td>
                <td>${phone}</td>
                <td>${packageText}</td>
                <td>${joinDate}</td>
                <td><button class="btn-delete" onclick="deleteRow(this)">Xóa</button></td>
            `;

            // Thêm hàng mới vào cuối danh sách hiển thị
            memberList.appendChild(newRow);

            // Làm trống form để sẵn sàng nhập người tiếp theo
            memberForm.reset();
        });
    }

    // ==========================================
    // 2. TÍNH NĂNG: XUẤT FILE EXCEL SẠCH ĐẸP
    // ==========================================
    if (exportBtn) {
        exportBtn.addEventListener('click', function () {
            const table = document.getElementById('memberTable');
            if (!table) return;

            // Nhân bản bảng ra bộ nhớ tạm để xử lý xóa cột "Hành Động" (nút Xóa màu đỏ)
            // Giúp file Excel tải về sạch sẽ, không bị dính chữ "Xóa" lỏ vào file dữ liệu
            const clonedTable = table.cloneNode(true);
            const rows = clonedTable.querySelectorAll('tr');
            rows.forEach(row => {
                if (row.lastElementChild) {
                    row.removeChild(row.lastElementChild); 
                }
            });

            // Sử dụng thư viện SheetJS (xlsx.full.min.js) để build file
            const worksheet = XLSX.utils.table_to_sheet(clonedTable);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Danh Sách Hội Viên");
            
            // Tải file trực tiếp xuống máy tính Dell của Ben
            XLSX.writeFile(workbook, "Danh_Sach_Hoi_Vien_Harmony_Gym.xlsx");
        });
    }
});

// ==========================================
// 3. TÍNH NĂNG: XÓA DATA (CHẠY ĐƯỢC CHO CẢ NGUYỄN VĂN A, TRẦN THỊ B VÀ THÀNH VIÊN MỚI)
// ==========================================
// Đặt hàm ở phạm vi ngoài (window) để thuộc tính onclick="deleteRow(this)" trong HTML luôn luôn gọi được
window.deleteRow = function (button) {
    if (confirm("Bạn có chắc chắn muốn xóa hội viên này khỏi hệ thống dữ liệu?")) {
        // Leo từ nút bấm lên thẻ <td> rồi lên thẳng hàng <tr> chứa dữ liệu hội viên đó
        const row = button.parentElement.parentElement;
        row.remove();
        
        // Gọi hàm sắp xếp lại số thứ tự (STT) 1, 2, 3 từ trên xuống dưới
        updateSTT();
    }
}

// Hàm bổ trợ tự động đánh lại số thứ tự sau khi xóa, tránh lệch số
function updateSTT() {
    const rows = document.querySelectorAll('#memberList tr');
    rows.forEach((row, index) => {
        if (row.cells.length > 0) {
            row.cells[0].innerText = index + 1;
        }
    });
}