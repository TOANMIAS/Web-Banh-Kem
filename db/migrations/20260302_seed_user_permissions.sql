/* Seed user-management permissions */

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'user.view')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('user.view', N'Xem danh sách người dùng');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'user.create')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('user.create', N'Tạo người dùng mới');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'user.update')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('user.update', N'Cập nhật thông tin người dùng');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'user.delete')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('user.delete', N'Xóa người dùng');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'user.status.update')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('user.status.update', N'Khóa/Mở khóa tài khoản người dùng');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'user.role.assign')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('user.role.assign', N'Gán vai trò cho người dùng');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'user.password.reset')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('user.password.reset', N'Đặt lại mật khẩu người dùng');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'user.contact.view')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('user.contact.view', N'Xem thông tin liên hệ người dùng');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'user.orders.view')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('user.orders.view', N'Xem lịch sử đơn hàng của người dùng');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'user.export')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('user.export', N'Xuất dữ liệu người dùng');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'product.view')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('product.view', N'Xem sản phẩm');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'payment.view')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('payment.view', N'Xem thanh toán');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'payment.update.status')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('payment.update.status', N'Cập nhật trạng thái thanh toán');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'order.view')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('order.view', N'Xem đơn hàng');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'order.update.status')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('order.update.status', N'Cập nhật trạng thái đơn hàng');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'shipping.manage')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('shipping.manage', N'Quản lý vận chuyển');
END

IF NOT EXISTS (SELECT 1 FROM CakePermission WHERE Code = 'promotion.manage')
BEGIN
    INSERT INTO CakePermission (Code, Description)
    VALUES ('promotion.manage', N'Quản lý khuyến mãi');
END
