DROP DATABASE IF EXISTS brazilian_mart;
CREATE DATABASE brazilian_mart
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE brazilian_mart;

CREATE TABLE customers (
    customer_id              CHAR(36)       NOT NULL,
    customer_name            VARCHAR(100)   NOT NULL,
    customer_email           VARCHAR(150)   NOT NULL,
    phone_encrypted          VARBINARY(255) NOT NULL,
    customer_zip_code_prefix CHAR(5)        NOT NULL,
    customer_city            VARCHAR(100)   NOT NULL,
    customer_state           VARCHAR(50)    NOT NULL,
    created_at               DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_customers PRIMARY KEY (customer_id),
    CONSTRAINT uq_customers_email UNIQUE (customer_email),
    CONSTRAINT chk_customers_java_state CHECK (
        customer_state IN (
            'Jawa Timur',
            'DKI Jakarta',
            'Jawa Barat',
            'Jawa Tengah',
            'DI Yogyakarta',
            'Banten'
        )
    )
) ENGINE=InnoDB;

CREATE TABLE app_users (
    user_id       INT                                      NOT NULL AUTO_INCREMENT,
    customer_id   CHAR(36)                                 NULL,
    username      VARCHAR(100)                             NOT NULL,
    password_hash VARCHAR(255)                             NOT NULL,
    role          ENUM('admin', 'operator', 'pelanggan')   NOT NULL DEFAULT 'pelanggan',
    is_active     TINYINT(1)                               NOT NULL DEFAULT 1,
    created_at    DATETIME                                 NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_app_users PRIMARY KEY (user_id),
    CONSTRAINT uq_app_users_customer UNIQUE (customer_id),
    CONSTRAINT uq_app_users_username UNIQUE (username),
    CONSTRAINT chk_app_users_active CHECK (is_active IN (0, 1)),
    CONSTRAINT fk_app_users_customer FOREIGN KEY (customer_id)
        REFERENCES customers (customer_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE products (
    product_id                 CHAR(36)                                                      NOT NULL,
    product_name               VARCHAR(150)                                                  NOT NULL,
    product_category_name      ENUM('makanan', 'minuman', 'pakaian_fashion', 'souvenir')     NOT NULL,
    price                      DECIMAL(12, 2)                                                NOT NULL,
    stock                      INT                                                           NOT NULL DEFAULT 0,
    product_description_length INT                                                           NOT NULL DEFAULT 0,
    product_photos_qty         INT                                                           NOT NULL DEFAULT 1,
    product_weight_g           INT                                                           NOT NULL,
    product_length_cm          INT                                                           NOT NULL,
    product_height_cm          INT                                                           NOT NULL,
    product_width_cm           INT                                                           NOT NULL,
    created_at                 DATETIME                                                      NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_products PRIMARY KEY (product_id),
    CONSTRAINT chk_products_price CHECK (price >= 0),
    CONSTRAINT chk_products_stock CHECK (stock >= 0),
    CONSTRAINT chk_products_dims CHECK (
        product_weight_g > 0 AND
        product_length_cm > 0 AND
        product_height_cm > 0 AND
        product_width_cm > 0
    )
) ENGINE=InnoDB;

CREATE TABLE orders (
    order_id                      CHAR(36)                                                                          NOT NULL,
    customer_id                   CHAR(36)                                                                          NOT NULL,
    order_status                  ENUM('created', 'approved', 'processing', 'shipped', 'delivered', 'canceled')     NOT NULL DEFAULT 'created',
    order_purchase_timestamp      DATETIME                                                                          NOT NULL DEFAULT CURRENT_TIMESTAMP,
    order_approved_at             DATETIME                                                                          NULL,
    order_delivered_carrier_date  DATETIME                                                                          NULL,
    order_delivered_customer_date DATETIME                                                                          NULL,
    order_estimated_delivery_date DATETIME                                                                          NOT NULL,

    CONSTRAINT pk_orders PRIMARY KEY (order_id),
    CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id)
        REFERENCES customers (customer_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE order_items (
    order_id            CHAR(36)       NOT NULL,
    order_item_id       INT            NOT NULL,
    product_id          CHAR(36)       NOT NULL,
    quantity            INT            NOT NULL DEFAULT 1,
    shipping_limit_date DATETIME       NOT NULL,
    price               DECIMAL(12, 2) NOT NULL,
    freight_value       DECIMAL(12, 2) NOT NULL DEFAULT 0.00,

    CONSTRAINT pk_order_items PRIMARY KEY (order_id, order_item_id),
    CONSTRAINT chk_order_items_qty CHECK (quantity > 0),
    CONSTRAINT chk_order_items_price CHECK (price >= 0),
    CONSTRAINT chk_order_items_freight CHECK (freight_value >= 0),
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id)
        REFERENCES orders (order_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT fk_order_items_product FOREIGN KEY (product_id)
        REFERENCES products (product_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE order_payments (
    payment_id    CHAR(36)                                                                    NOT NULL,
    order_id      CHAR(36)                                                                    NOT NULL,
    payment_type  ENUM('bank_transfer', 'e_wallet', 'credit_card', 'debit_card', 'voucher')   NOT NULL,
    payment_value DECIMAL(12, 2)                                                              NOT NULL,

    CONSTRAINT pk_order_payments PRIMARY KEY (payment_id),
    CONSTRAINT uq_order_payments_order UNIQUE (order_id),
    CONSTRAINT chk_order_payments_value CHECK (payment_value >= 0),
    CONSTRAINT fk_order_payments_order FOREIGN KEY (order_id)
        REFERENCES orders (order_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE audit_logs (
    log_id      INT                                NOT NULL AUTO_INCREMENT,
    user_id     INT                                NOT NULL,
    table_name  VARCHAR(64)                        NOT NULL,
    record_id   VARCHAR(64)                        NOT NULL,
    action_type ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    old_value   TEXT                               NULL,
    new_value   TEXT                               NULL,
    changed_at  DATETIME                           NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_audit_logs PRIMARY KEY (log_id),
    CONSTRAINT fk_audit_logs_user FOREIGN KEY (user_id)
        REFERENCES app_users (user_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE OR REPLACE VIEW v_customers_public AS
SELECT
    customer_id,
    customer_name,
    customer_email,
    customer_zip_code_prefix,
    customer_city,
    customer_state,
    created_at
FROM customers;

CREATE INDEX idx_products_category ON products(product_category_name);
CREATE INDEX idx_products_name ON products(product_name);
CREATE INDEX idx_products_stock ON products(stock);

CREATE INDEX idx_orders_status_date ON orders(order_status, order_purchase_timestamp);
CREATE INDEX idx_orders_customer_date ON orders(customer_id, order_purchase_timestamp);
CREATE INDEX idx_orders_date_status ON orders (order_purchase_timestamp, order_status);

CREATE INDEX idx_order_items_price ON order_items(price);
CREATE INDEX idx_order_items_shipping ON order_items(shipping_limit_date);

CREATE INDEX idx_order_payments_type ON order_payments(payment_type);

CREATE INDEX idx_customers_name ON customers(customer_name);
CREATE INDEX idx_customers_region ON customers(customer_state, customer_city);
CREATE INDEX idx_customers_state ON customers (customer_state);

CREATE INDEX idx_audit_logs_table_time ON audit_logs(table_name, changed_at);

ANALYZE TABLE customers, app_users, products, orders, order_items, order_payments, audit_logs;