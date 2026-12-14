USE brazilian_mart;

DROP TRIGGER IF EXISTS trg_products_after_insert;
DROP TRIGGER IF EXISTS trg_products_after_update;
DROP TRIGGER IF EXISTS trg_products_after_delete;
DROP TRIGGER IF EXISTS trg_orders_after_update;
DROP TRIGGER IF EXISTS trg_customers_after_update;

DELIMITER $$

-- 1. Audit Log untuk Tabel products
CREATE TRIGGER trg_products_after_insert
AFTER INSERT ON products
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (user_id, table_name, record_id, action_type, old_value, new_value)
    VALUES (
        COALESCE(@current_user_id, (SELECT MIN(user_id) FROM app_users WHERE role = 'admin')),
        'products',
        NEW.product_id,
        'INSERT',
        NULL,
        JSON_OBJECT('product_name', NEW.product_name, 'category', NEW.product_category_name, 'price', NEW.price, 'stock', NEW.stock)
    );
END$$

CREATE TRIGGER trg_products_after_update
AFTER UPDATE ON products
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (user_id, table_name, record_id, action_type, old_value, new_value)
    VALUES (
        COALESCE(@current_user_id, (SELECT MIN(user_id) FROM app_users WHERE role = 'admin')),
        'products',
        NEW.product_id,
        'UPDATE',
        JSON_OBJECT('product_name', OLD.product_name, 'price', OLD.price, 'stock', OLD.stock),
        JSON_OBJECT('product_name', NEW.product_name, 'price', NEW.price, 'stock', NEW.stock)
    );
END$$

CREATE TRIGGER trg_products_after_delete
AFTER DELETE ON products
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (user_id, table_name, record_id, action_type, old_value, new_value)
    VALUES (
        COALESCE(@current_user_id, (SELECT MIN(user_id) FROM app_users WHERE role = 'admin')),
        'products',
        OLD.product_id,
        'DELETE',
        JSON_OBJECT('product_name', OLD.product_name, 'price', OLD.price, 'stock', OLD.stock),
        NULL
    );
END$$

-- 2. Audit Log untuk Perubahan Status pada Tabel orders
CREATE TRIGGER trg_orders_after_update
AFTER UPDATE ON orders
FOR EACH ROW
BEGIN
    IF OLD.order_status <> NEW.order_status THEN
        INSERT INTO audit_logs (user_id, table_name, record_id, action_type, old_value, new_value)
        VALUES (
            COALESCE(@current_user_id, (SELECT MIN(user_id) FROM app_users WHERE role = 'admin')),
            'orders',
            NEW.order_id,
            'UPDATE',
            JSON_OBJECT('order_status', OLD.order_status),
            JSON_OBJECT('order_status', NEW.order_status)
        );
    END IF;
END$$

-- 3. Audit Log untuk Perubahan Profil pada Tabel customers
CREATE TRIGGER trg_customers_after_update
AFTER UPDATE ON customers
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (user_id, table_name, record_id, action_type, old_value, new_value)
    VALUES (
        COALESCE(@current_user_id, (SELECT MIN(user_id) FROM app_users WHERE role = 'admin')),
        'customers',
        NEW.customer_id,
        'UPDATE',
        JSON_OBJECT('customer_name', OLD.customer_name, 'customer_email', OLD.customer_email, 'customer_city', OLD.customer_city),
        JSON_OBJECT('customer_name', NEW.customer_name, 'customer_email', NEW.customer_email, 'customer_city', NEW.customer_city)
    );
END$$

DELIMITER ;