/*
 * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script "scripts/add_file_headers.cjs"
 * File: services/api.ts
 * Mô tả: File mã nguồn của dự án ShopSweet.
 * Ngày gắn: 2026-03-06
 * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.
 */

import { Product } from '../types';

const API_BASE_URL = ((import.meta as any)?.env?.VITE_API_BASE || 'http://localhost:5001/api').replace(/\/$/, '');

// Chức năng: Lấy danh sách sản phẩm (normalize fields và image URLs)
export const fetchProducts = async (): Promise<Product[]> => {
    try {
        const response = await fetch(`${API_BASE_URL}/products`);
        if (!response.ok) throw new Error('Failed to fetch products');
        const data = await response.json();
        // normalize image URLs: if image is a relative path, prefix with API origin
        const origin = API_BASE_URL.replace(/\/api\/?$/, '');
        return (data || []).map((p: any) => ({
            ...p,
            categoryId: p.categoryId ?? p.CategoryId ?? null,
            shortDescription: p.shortDescription || p.ShortDescription || null,
            stock: Number(p.stock || p.Stock || 0),
            createdAt: p.createdAt || p.CreatedDate,
            promoPrice: p.promoPrice != null ? Number(p.promoPrice) : (p.PromoPrice != null ? Number(p.PromoPrice) : null),
            promoDiscount: p.promoDiscount != null ? Number(p.promoDiscount) : (p.PromoDiscount != null ? Number(p.PromoDiscount) : null),
            promoCode: p.promoCode || p.PromoCode || null,
            promoType: p.promoType || p.PromoType || null,
            promoValue: p.promoValue != null ? Number(p.promoValue) : (p.PromoValue != null ? Number(p.PromoValue) : null),
            promoTitle: p.promoTitle || p.PromoTitle || null,
            image: p.image && typeof p.image === 'string' && !p.image.startsWith('http') ? `${origin}${p.image.startsWith('/') ? '' : '/'}${p.image}` : (p.image || `https://via.placeholder.com/300`),
            isBestSeller: (p.isBestSeller != null) ? Boolean(p.isBestSeller) : Boolean(p.IsBestSeller)
        }));
    } catch (error) {
        console.error('Error fetching products:', error);
        return [];
    }
};

// Chức năng: Lấy danh sách danh mục (public)
export const fetchCategories = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/categories`);
        if (!response.ok) throw new Error('Failed to fetch categories');
        const data = await response.json();
        const origin = API_BASE_URL.replace(/\/api\/?$/, '');
        // normalize ImageUrl if present
        return (data || []).map((c: any) => ({ ...c, ImageUrl: c.ImageUrl && typeof c.ImageUrl === 'string' && !c.ImageUrl.startsWith('http') ? `${origin}${c.ImageUrl.startsWith('/') ? '' : '/'}${c.ImageUrl}` : c.ImageUrl }));
    } catch (error) {
        console.error('Error fetching categories:', error);
        return [];
    }
};

// Chức năng: Lấy danh sách danh mục cho trang admin
// Admin categories
export const fetchAdminCategories = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/categories`);
        if (!res.ok) throw new Error('Failed to fetch admin categories');
        const data = await res.json();
        const origin = API_BASE_URL.replace(/\/api\/?$/, '');
        return (data || []).map((c: any) => ({ ...c, ImageUrl: c.ImageUrl && typeof c.ImageUrl === 'string' && !c.ImageUrl.startsWith('http') ? `${origin}${c.ImageUrl.startsWith('/') ? '' : '/'}${c.ImageUrl}` : c.ImageUrl }));
    } catch (err) {
        console.error('Error fetching admin categories:', err);
        return [];
    }
};

// Chức năng: Tạo danh mục (admin)
export const createCategory = async (payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/categories`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            console.error('Create category failed:', res.status, text);
            throw new Error(text || 'Create category failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error creating category:', err);
        throw err;
    }
};

// Chức năng: Cập nhật danh mục (admin)
export const updateCategory = async (id: string | number, payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/categories/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            console.error('Update category failed:', res.status, text);
            throw new Error(text || 'Update category failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error updating category:', err);
        throw err;
    }
};

// Chức năng: Xóa danh mục (admin)
export const deleteCategory = async (id: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/categories/${id}`, { method: 'DELETE' });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            console.error('Delete category failed:', res.status, text);
            throw new Error(text || 'Delete category failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error deleting category:', err);
        throw err;
    }
};



// Chức năng: Xóa sản phẩm
export const deleteProduct = async (id: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/products/${id}`, { method: 'DELETE' });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            console.error('Delete product failed:', res.status, text);
            throw new Error(text || 'Delete failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error deleting product:', err);
        return null;
    }
};

// Chức năng: Tạo sản phẩm
export const createProduct = async (payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/products`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            console.error('Create product failed:', res.status, text);
            throw new Error(text || 'Create failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error creating product:', err);
        throw err;
    }
};

// Chức năng: Cập nhật sản phẩm
export const updateProduct = async (id: string | number, payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/products/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            console.error('Update product failed:', res.status, text);
            throw new Error(text || 'Update failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error updating product:', err);
        throw err;
    }
};

// Chức năng: Lấy danh sách đơn hàng (có thể lọc)
export const fetchOrders = async (filter?: { userId?: number; email?: string }) => {
    try {
        const params = new URLSearchParams();
        if (filter?.userId) params.set('userId', String(filter.userId));
        if (filter?.email) params.set('email', String(filter.email));
        const query = params.toString() ? `?${params.toString()}` : '';
        const res = await fetch(`${API_BASE_URL}/orders${query}`);
        if (!res.ok) throw new Error('Failed to fetch orders');
        return await res.json();
    } catch (err) {
        console.error('Error fetching orders:', err);
        return [];
    }
};

// Chức năng: Tạo đơn hàng
export const createOrder = async (payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            throw new Error(text || 'Create order failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error creating order:', err);
        throw err;
    }
};

// Chức năng: Lấy giỏ hàng cho user (server-persisted)
// Cart (client helpers for server-side persisted cart)
export const fetchCart = async (userId: number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/cart?userId=${encodeURIComponent(String(userId))}`);
        if (!res.ok) throw new Error('Failed to fetch cart');
        return await res.json();
    } catch (err) {
        console.error('Error fetching cart:', err);
        return { cartId: null, userId, items: [] };
    }
};

// Chức năng: Thêm item vào giỏ hàng (server)
export const addCartItem = async (cartId: number, productId: number, quantity: number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/cart/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cartId, productId, quantity })
        });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            throw new Error(text || 'Add cart item failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error adding cart item:', err);
        throw err;
    }
};

// Chức năng: Cập nhật số lượng item trong giỏ hàng
export const updateCartItem = async (id: number, quantity: number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/cart/items/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quantity })
        });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            throw new Error(text || 'Update cart item failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error updating cart item:', err);
        throw err;
    }
};

// Chức năng: Xóa item khỏi giỏ hàng
export const deleteCartItem = async (id: number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/cart/items/${id}`, { method: 'DELETE' });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            throw new Error(text || 'Delete cart item failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error deleting cart item:', err);
        throw err;
    }
};

// Chức năng: Xóa toàn bộ giỏ hàng
export const clearCart = async (cartId: number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/cart/${cartId}`, { method: 'DELETE' });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            throw new Error(text || 'Clear cart failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error clearing cart:', err);
        throw err;
    }
};

// Variants
// Chức năng: Lấy variants cho một sản phẩm
export const fetchVariants = async (productId: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/products/${productId}/variants`);
        if (!res.ok) throw new Error('Failed to fetch variants');
        return await res.json();
    } catch (err) {
        console.error('Error fetching variants:', err);
        return [];
    }
};

// Chức năng: Tạo variant cho sản phẩm
export const createVariant = async (productId: string | number, payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/products/${productId}/variants`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            throw new Error(text || 'Create variant failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error creating variant:', err);
        throw err;
    }
};

// Chức năng: Cập nhật variant
export const updateVariant = async (id: string | number, payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/variants/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            throw new Error(text || 'Update variant failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error updating variant:', err);
        throw err;
    }
};

// Chức năng: Xóa variant
export const deleteVariant = async (id: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/variants/${id}`, { method: 'DELETE' });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            throw new Error(text || 'Delete variant failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error deleting variant:', err);
        throw err;
    }
};

// Chức năng: Cập nhật trạng thái đơn hàng
export const updateOrderStatus = async (id: string | number, status: string) => {
    try {
        const res = await fetch(`${API_BASE_URL}/orders/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
        if (!res.ok) throw new Error('Update order failed');
        return await res.json();
    } catch (err) {
        console.error('Error updating order status:', err);
        return null;
    }
};

// Chức năng: Khách xác nhận đã nhận hàng
export const confirmOrderReceived = async (id: string | number, userId: number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/orders/${id}/confirm-received`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId })
        });
        if (!res.ok) {
            let msg = 'Xác nhận nhận hàng thất bại';
            try {
                const data = await res.json();
                msg = data?.error || msg;
            } catch (_) {
                const text = await res.text().catch(() => null);
                if (text) msg = text;
            }
            throw new Error(msg);
        }
        return await res.json();
    } catch (err) {
        console.error('Error confirming order received:', err);
        throw err;
    }
};

// Chức năng: Xóa đơn hàng
export const deleteOrder = async (id: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/orders/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete order failed');
        return await res.json();
    } catch (err) {
        console.error('Error deleting order:', err);
        return null;
    }
};

// Chức năng: Lấy thống kê đơn hàng
export const fetchOrderStats = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/orders/stats/summary`);
        if (!res.ok) throw new Error('Failed to fetch stats');
        return await res.json();
    } catch (err) {
        console.error('Error fetching order stats:', err);
        return { total: 0, pending: 0, processing: 0, completed: 0, cancelled: 0 };
    }
};

// Users
// Chức năng: Tạo user (gọi API)
export const createUser = async (payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/users`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        if (!res.ok) {
            const data = await res.json().catch(() => null);
            throw new Error(data?.error || 'Create user failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error creating user:', err);
        throw err;
    }
};

// Chức năng: Đăng nhập bằng email và mật khẩu
export const loginUser = async (email: string, password: string) => {
    try {
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        if (!res.ok) {
            const data = await res.json().catch(() => null);
            throw new Error(data?.error || 'Đăng nhập thất bại');
        }
        return await res.json();
    } catch (err) {
        console.error('Error logging in user:', err);
        throw err;
    }
};

// Chức năng: Quên mật khẩu - tạo mật khẩu tạm và gửi về email hoặc trả về cho môi trường local
export const forgotPassword = async (email: string) => {
    try {
        const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
            throw new Error(data?.error || 'Không thể khôi phục mật khẩu');
        }
        return data;
    } catch (err) {
        console.error('Error requesting forgot password:', err);
        throw err;
    }
};

// Chức năng: Cập nhật thông tin user
export const updateUser = async (id: string | number, payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/users/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        if (!res.ok) throw new Error('Update user failed');
        return await res.json();
    } catch (err) {
        console.error('Error updating user:', err);
        return null;
    }
};

// Chức năng: Đổi mật khẩu người dùng
export const changeUserPassword = async (id: string | number, oldPassword: string, newPassword: string) => {
    try {
        const res = await fetch(`${API_BASE_URL}/users/${id}/password`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ oldPassword, newPassword })
        });
        if (!res.ok) {
            let msg = 'Đổi mật khẩu thất bại';
            try {
                const data = await res.json();
                msg = data?.error || msg;
            } catch (_) {
                const text = await res.text().catch(() => null);
                if (text) msg = text;
            }
            throw new Error(msg);
        }
        return await res.json();
    } catch (err) {
        console.error('Error changing user password:', err);
        throw err;
    }
};

// Chức năng: Xóa user
export const deleteUser = async (id: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/users/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete user failed');
        return await res.json();
    } catch (err) {
        console.error('Error deleting user:', err);
        return null;
    }
};

// Chức năng: Lấy danh sách vai trò (roles)
// Roles (phân quyền)
export const fetchRoles = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/roles`);
        if (!res.ok) throw new Error('Failed to fetch roles');
        return await res.json();
    } catch (err) {
        console.error('Error fetching roles:', err);
        return [];
    }
};

// Chức năng: Tạo role
export const createRole = async (payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/roles`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Create role failed');
        return await res.json();
    } catch (err) {
        console.error('Error creating role:', err);
        return null;
    }
};

// Chức năng: Cập nhật role
export const updateRole = async (id: string | number, payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/roles/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Update role failed');
        return await res.json();
    } catch (err) {
        console.error('Error updating role:', err);
        return null;
    }
};

// Chức năng: Xóa role
export const deleteRole = async (id: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/roles/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete role failed');
        return await res.json();
    } catch (err) {
        console.error('Error deleting role:', err);
        return null;
    }
};

// Chức năng: Lấy banners (admin)
// Banners (admin)
export const fetchAdminBanners = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/banners`);
        if (!res.ok) throw new Error('Failed to fetch banners');
        const data = await res.json();
        const origin = API_BASE_URL.replace(/\/api\/?$/, '');
        return (data || []).map((b: any) => ({
            ...b,
            ImageUrl: b.ImageUrl && typeof b.ImageUrl === 'string' && !b.ImageUrl.startsWith('http') ? `${origin}${b.ImageUrl.startsWith('/') ? '' : '/'}${b.ImageUrl}` : b.ImageUrl,
            Link: b.Link && typeof b.Link === 'string' && !b.Link.startsWith('http') ? `${origin}${b.Link.startsWith('/') ? '' : '/'}${b.Link}` : b.Link,
        }));
    } catch (err) {
        console.error('Error fetching admin banners:', err);
        return [];
    }
};

// Chức năng: Lấy banners cho storefront (public)
// Public banners (storefront)
export const fetchBanners = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/banners`);
        if (!res.ok) throw new Error('Failed to fetch banners');
        const data = await res.json();
        const origin = API_BASE_URL.replace(/\/api\/?$/, '');
        return (data || []).map((b: any) => ({
            ...b,
            ImageUrl: b.ImageUrl && typeof b.ImageUrl === 'string' && !b.ImageUrl.startsWith('http') ? `${origin}${b.ImageUrl.startsWith('/') ? '' : '/'}${b.ImageUrl}` : b.ImageUrl,
            Link: b.Link && typeof b.Link === 'string' && !b.Link.startsWith('http') ? `${origin}${b.Link.startsWith('/') ? '' : '/'}${b.Link}` : b.Link,
        }));
    } catch (err) {
        console.error('Error fetching banners:', err);
        return [];
    }
};

// Chức năng: Tạo banner (admin)
export const createBanner = async (payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/banners`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Create banner failed');
        return await res.json();
    } catch (err) {
        console.error('Error creating banner:', err);
        return null;
    }
};

// Chức năng: Cập nhật banner (admin)
export const updateBanner = async (id: string | number, payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/banners/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Update banner failed');
        return await res.json();
    } catch (err) {
        console.error('Error updating banner:', err);
        return null;
    }
};

// Chức năng: Xóa banner (admin)
export const deleteBanner = async (id: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/banners/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete banner failed');
        return await res.json();
    } catch (err) {
        console.error('Error deleting banner:', err);
        return null;
    }
};

// Chức năng: Lấy permissions (quyền hạn hệ thống)
// Permissions
export const fetchPermissions = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/permissions`);
        if (!res.ok) throw new Error('Failed to fetch permissions');
        return await res.json();
    } catch (err) {
        console.error('Error fetching permissions:', err);
        return [];
    }
};

// Chức năng: Tạo permission
export const createPermission = async (payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/permissions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Create permission failed');
        return await res.json();
    } catch (err) {
        console.error('Error creating permission:', err);
        return null;
    }
};

// Chức năng: Cập nhật permission
export const updatePermission = async (id: string | number, payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/permissions/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Update permission failed');
        return await res.json();
    } catch (err) {
        console.error('Error updating permission:', err);
        return null;
    }
};

// Chức năng: Xóa permission
export const deletePermission = async (id: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/permissions/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete permission failed');
        return await res.json();
    } catch (err) {
        console.error('Error deleting permission:', err);
        return null;
    }
};

// Chức năng: Lấy permission của 1 role
export const fetchRolePermissions = async (roleId: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/roles/${roleId}/permissions`);
        if (!res.ok) throw new Error('Failed to fetch role permissions');
        return await res.json();
    } catch (err) {
        console.error('Error fetching role permissions:', err);
        return [];
    }
};

// Chức năng: Thay thế danh sách permission cho 1 role
export const updateRolePermissions = async (roleId: string | number, permissionIds: number[]) => {
    try {
        const res = await fetch(`${API_BASE_URL}/roles/${roleId}/permissions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ permissionIds }),
        });
        if (!res.ok) throw new Error('Update role permissions failed');
        return await res.json();
    } catch (err) {
        console.error('Error updating role permissions:', err);
        return null;
    }
};

// Chức năng: Gửi tin nhắn liên hệ (public)
// Contact (public + admin)
export const sendContactMessage = async (payload: { fullName?: string; email: string; message: string }) => {
    try {
        const res = await fetch(`${API_BASE_URL}/contact`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Send contact failed');
        return await res.json();
    } catch (err) {
        console.error('Error sending contact message:', err);
        return null;
    }
};

// Chức năng: Lấy danh sách contact cho admin
export const fetchAdminContacts = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/contacts`);
        if (!res.ok) throw new Error('Failed to fetch admin contacts');
        return await res.json();
    } catch (err) {
        console.error('Error fetching admin contacts:', err);
        return [];
    }
};

// Chức năng: Xóa contact (admin)
export const deleteContact = async (id: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/contacts/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete contact failed');
        return await res.json();
    } catch (err) {
        console.error('Error deleting contact:', err);
        return null;
    }
};

// Chức năng: Quản lý News (article/video) - public và admin
// News (public + admin)
export interface NewsItemPayload {
    title: string;
    summary?: string;
    content?: string;
    type: 'article' | 'video';
    mediaUrl?: string;
    thumbnailUrl?: string;
    sourceUrl?: string;
    isActive?: boolean;
}

export const fetchNews = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/news`);
        if (!res.ok) throw new Error('Failed to fetch news');
        return await res.json();
    } catch (err) {
        console.error('Error fetching news:', err);
        return [];
    }
};

export const fetchAdminNews = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/news`);
        if (!res.ok) throw new Error('Failed to fetch admin news');
        return await res.json();
    } catch (err) {
        console.error('Error fetching admin news:', err);
        return [];
    }
};

export const createNews = async (payload: NewsItemPayload) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/news`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Create news failed');
        return await res.json();
    } catch (err) {
        console.error('Error creating news:', err);
        return null;
    }
};

export const updateNews = async (id: string | number, payload: Partial<NewsItemPayload>) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/news/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Update news failed');
        return await res.json();
    } catch (err) {
        console.error('Error updating news:', err);
        return null;
    }
};

export const deleteNews = async (id: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/news/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete news failed');
        return await res.json();
    } catch (err) {
        console.error('Error deleting news:', err);
        return null;
    }
};

// Reviews (admin)
export const fetchAdminReviews = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/reviews`);
        if (!res.ok) throw new Error('Failed to fetch admin reviews');
        return await res.json();
    } catch (err) {
        console.error('Error fetching admin reviews:', err);
        return [];
    }
};

export const deleteReview = async (id: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/reviews/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete review failed');
        return await res.json();
    } catch (err) {
        console.error('Error deleting review:', err);
        return null;
    }
};

// Ingredients (admin)
export const fetchIngredients = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/ingredients`);
        if (!res.ok) throw new Error('Failed to fetch public ingredients');
        return await res.json();
    } catch (err) {
        console.error('Error fetching public ingredients:', err);
        return [];
    }
};

export const fetchAdminIngredients = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/ingredients`);
        if (!res.ok) throw new Error('Failed to fetch ingredients');
        return await res.json();
    } catch (err) {
        console.error('Error fetching ingredients:', err);
        return [];
    }
};

export const createIngredient = async (payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/ingredients`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Create ingredient failed');
        return await res.json();
    } catch (err) {
        console.error('Error creating ingredient:', err);
        return null;
    }
};

export const updateIngredient = async (id: string | number, payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/ingredients/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Update ingredient failed');
        return await res.json();
    } catch (err) {
        console.error('Error updating ingredient:', err);
        return null;
    }
};

export const deleteIngredient = async (id: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/ingredients/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete ingredient failed');
        return await res.json();
    } catch (err) {
        console.error('Error deleting ingredient:', err);
        return null;
    }
};

export const fetchProductIngredients = async (productId: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/products/${productId}/ingredients`);
        if (!res.ok) throw new Error('Failed to fetch product ingredients');
        return await res.json();
    } catch (err) {
        console.error('Error fetching product ingredients:', err);
        return [];
    }
};

export const updateProductIngredients = async (productId: string | number, ingredientItems: Array<{ ingredientId: number; quantity?: number | null }>) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/products/${productId}/ingredients`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ingredientItems }),
        });
        if (!res.ok) throw new Error('Update product ingredients failed');
        return await res.json();
    } catch (err) {
        console.error('Error updating product ingredients:', err);
        return null;
    }
};

// Shippings (admin)
export const fetchAdminShippings = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/shippings`);
        if (!res.ok) throw new Error('Failed to fetch shippings');
        return await res.json();
    } catch (err) {
        console.error('Error fetching shippings:', err);
        return [];
    }
};

export const updateShipping = async (id: string | number, payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/shippings/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Update shipping failed');
        return await res.json();
    } catch (err) {
        console.error('Error updating shipping:', err);
        return null;
    }
};

// Payments (admin)
export const fetchAdminPayments = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/payments`);
        if (!res.ok) throw new Error('Failed to fetch payments');
        return await res.json();
    } catch (err) {
        console.error('Error fetching payments:', err);
        return [];
    }
};

export const updatePayment = async (id: string | number, payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/payments/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) {
            let msg = 'Update payment failed';
            try {
                const data = await res.json();
                msg = data?.error || msg;
            } catch (_) {
                const text = await res.text().catch(() => null);
                if (text) msg = text;
            }
            throw new Error(msg);
        }
        return await res.json();
    } catch (err) {
        console.error('Error updating payment:', err);
        throw err;
    }
};

// Promotions
export const fetchAdminPromotions = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/promotions`);
        if (!res.ok) throw new Error('Failed to fetch promotions');
        return await res.json();
    } catch (err) {
        console.error('Error fetching promotions:', err);
        return [];
    }
};

export const createPromotion = async (payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/promotions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Create promotion failed');
        return await res.json();
    } catch (err) {
        console.error('Error creating promotion:', err);
        return null;
    }
};

export const updatePromotion = async (id: string | number, payload: any) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/promotions/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Update promotion failed');
        return await res.json();
    } catch (err) {
        console.error('Error updating promotion:', err);
        return null;
    }
};

export const deletePromotion = async (id: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/promotions/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete promotion failed');
        return await res.json();
    } catch (err) {
        console.error('Error deleting promotion:', err);
        return null;
    }
};

export const assignPromotion = async (id: string | number, productIds: number[] = [], variantIds: number[] = []) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/promotions/${id}/assign`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productIds, variantIds }),
        });
        if (!res.ok) throw new Error('Assign promotion failed');
        return await res.json();
    } catch (err) {
        console.error('Error assigning promotion:', err);
        return null;
    }
};

export const fetchPromotionAssignments = async (id: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/promotions/${id}/assign`);
        if (!res.ok) throw new Error('Fetch promotion assignments failed');
        return await res.json();
    } catch (err) {
        console.error('Error fetching promotion assignments:', err);
        return { productIds: [], variantIds: [] };
    }
};

export const validatePromotionCode = async (code: string, items: any[], context?: { email?: string; userId?: number | string }) => {
    try {
        const res = await fetch(`${API_BASE_URL}/promotions/validate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, items, email: context?.email, userId: context?.userId }),
        });
        if (!res.ok) return await res.json();
        return await res.json();
    } catch (err) {
        console.error('Error validating promotion:', err);
        return { valid: false, reason: 'Lỗi server' };
    }
};

export const subscribeNewsletter = async (email: string) => {
    try {
        const res = await fetch(`${API_BASE_URL}/newsletter/subscribe`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
        });
        return await res.json();
    } catch (err) {
        console.error('Error subscribing newsletter:', err);
        return { success: false, error: 'Lỗi server' };
    }
};

export const uploadImage = async (file: File) => {
    try {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch(`${API_BASE_URL}/uploads`, {
            method: 'POST',
            body: fd
        });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            console.error('Upload failed:', res.status, text);
            throw new Error(text || 'Upload failed');
        }
        return await res.json(); // { url, filename }
    } catch (err) {
        console.error('Error uploading image:', err);
        throw err;
    }
};

export const fetchProductImages = async (productId: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/products/${productId}/images`);
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            console.error('Fetch product images failed:', res.status, text);
            throw new Error(text || 'Fetch product images failed');
        }
        const data = await res.json();
        const origin = API_BASE_URL.replace(/\/api\/?$/, '');
        // normalize to array of image URLs (strings)
        if (Array.isArray(data)) {
            return data.map((r: any) => {
                const src = (typeof r === 'string') ? r : (r.ImageUrl || r.imageUrl || r.url || r.image || '');
                if (!src) return '';
                return (typeof src === 'string' && !src.startsWith('http')) ? `${origin}${src.startsWith('/') ? '' : '/'}${src}` : src;
            }).filter(Boolean);
        }
        return [];
    } catch (err) {
        console.error('Error fetching product images:', err);
        return [];
    }
};

export const fetchProductReviews = async (productId: string | number) => {
    try {
        const res = await fetch(`${API_BASE_URL}/products/${productId}/reviews`);
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            console.error('Fetch product reviews failed:', res.status, text);
            throw new Error(text || 'Fetch product reviews failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error fetching product reviews:', err);
        return [];
    }
};

export const submitProductReview = async (productId: string | number, payload: { rating: number; comment?: string; userId?: number | null }) => {
    try {
        const res = await fetch(`${API_BASE_URL}/products/${productId}/reviews`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!res.ok) {
            const text = await res.text().catch(() => null);
            console.error('Submit review failed:', res.status, text);
            throw new Error(text || 'Submit review failed');
        }
        return await res.json();
    } catch (err) {
        console.error('Error submitting review:', err);
        throw err;
    }
};

export const usePromotion = async (code: string) => {
    try {
        const res = await fetch(`${API_BASE_URL}/promotions/use`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code }),
        });
        if (!res.ok) return await res.json();
        return await res.json();
    } catch (err) {
        console.error('Error using promotion:', err);
        return { success: false, error: 'Lỗi server' };
    }
};
