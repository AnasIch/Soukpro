-- ============================================================================
-- SoukPro — Schéma MySQL 8 (Marketplace B2B multi-fournisseurs)
-- Conforme au Cahier des Charges §7 et à l'API REST Spring Boot.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS soukpro_b2b
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE soukpro_b2b;

CREATE TABLE IF NOT EXISTS categories (
    id                VARCHAR(80)  PRIMARY KEY,
    slug              VARCHAR(80)  NOT NULL UNIQUE,
    name              VARCHAR(100) NOT NULL UNIQUE,
    description       TEXT,
    short_description VARCHAR(120),
    groupe            VARCHAR(60)  NOT NULL,
    created_at        DATETIME(6)  NOT NULL,
    updated_at        DATETIME(6)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS suppliers (
    id                VARCHAR(100) PRIMARY KEY,
    name              VARCHAR(150) NOT NULL,
    contact_name      VARCHAR(150) NOT NULL,
    email             VARCHAR(150) NOT NULL,
    phone             VARCHAR(30)  NOT NULL,
    address           VARCHAR(255),
    city              VARCHAR(100) NOT NULL,
    region            VARCHAR(120),
    description       TEXT,
    business_category VARCHAR(80),
    since_year        INT          NOT NULL,
    response_time     VARCHAR(30),
    logo_color        VARCHAR(30),
    verified          BOOLEAN      NOT NULL DEFAULT FALSE,
    recommended       BOOLEAN      NOT NULL DEFAULT FALSE,
    rating            DOUBLE       NOT NULL DEFAULT 0,
    review_count      INT          NOT NULL DEFAULT 0,
    status            VARCHAR(30)  NOT NULL DEFAULT 'PENDING',
    rejection_reason  VARCHAR(500),
    created_at        DATETIME(6)  NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS supplier_history (
    supplier_id VARCHAR(100) NOT NULL,
    step_order  INT          NOT NULL,
    status      VARCHAR(30)  NOT NULL,
    changed_at  DATETIME(6)  NOT NULL,
    reason      VARCHAR(500),
    actor       VARCHAR(80),
    PRIMARY KEY (supplier_id, step_order),
    CONSTRAINT fk_supplier_history_supplier FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
    id               VARCHAR(100) PRIMARY KEY,
    name             VARCHAR(150) NOT NULL,
    username         VARCHAR(80)  UNIQUE,
    email            VARCHAR(150) NOT NULL UNIQUE,
    password_hash    VARCHAR(255) NOT NULL,
    role             VARCHAR(30)  NOT NULL, -- admin | commercant | fournisseur
    status           VARCHAR(30)  NOT NULL DEFAULT 'ACTIVE',
    business_name    VARCHAR(150),
    business_type    VARCHAR(120),
    city             VARCHAR(100),
    phone            VARCHAR(30),
    supplier_id      VARCHAR(100) UNIQUE,
    delivery_address VARCHAR(160),
    delivery_city    VARCHAR(100),
    delivery_phone   VARCHAR(30),
    created_at       DATETIME(6)  NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_history (
    user_id    VARCHAR(100) NOT NULL,
    step_order INT          NOT NULL,
    status     VARCHAR(30)  NOT NULL,
    changed_at DATETIME(6)  NOT NULL,
    reason     VARCHAR(500),
    actor      VARCHAR(80),
    PRIMARY KEY (user_id, step_order),
    CONSTRAINT fk_user_history_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
    id               VARCHAR(120)   PRIMARY KEY,
    supplier_id      VARCHAR(100)   NOT NULL,
    category_id      VARCHAR(80)    NOT NULL,
    name             VARCHAR(150)   NOT NULL,
    brand            VARCHAR(100),
    description      TEXT,
    prix_reference   DECIMAL(10, 2) NOT NULL,
    unit             VARCHAR(40)    NOT NULL,
    unit_plural      VARCHAR(40),
    quantite_min     INT            NOT NULL,
    stock_level      VARCHAR(20)    NOT NULL, -- in_stock | low | out
    stock_quantity   INT,
    photo            LONGTEXT,
    alt              VARCHAR(200),
    rating           DOUBLE         NOT NULL DEFAULT 0,
    review_count     INT            NOT NULL DEFAULT 0,
    sales            INT            NOT NULL DEFAULT 0,
    featured         BOOLEAN        NOT NULL DEFAULT FALSE,
    status           VARCHAR(30)    NOT NULL DEFAULT 'PENDING', -- PENDING | PUBLISHED | REJECTED
    rejection_reason VARCHAR(500),
    created_at       DATETIME(6)    NOT NULL,
    updated_at       DATETIME(6),
    INDEX idx_products_supplier (supplier_id),
    INDEX idx_products_category (category_id),
    INDEX idx_products_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS product_history (
    product_id VARCHAR(120) NOT NULL,
    step_order INT          NOT NULL,
    status     VARCHAR(30)  NOT NULL,
    changed_at DATETIME(6)  NOT NULL,
    reason     VARCHAR(500),
    actor      VARCHAR(80),
    PRIMARY KEY (product_id, step_order),
    CONSTRAINT fk_product_history_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS price_ranges (
    id            BIGINT         AUTO_INCREMENT PRIMARY KEY,
    product_id    VARCHAR(120)   NOT NULL,
    quantite_min  INT            NOT NULL,
    quantite_max  INT,
    prix_unitaire DECIMAL(10, 2) NOT NULL,
    INDEX idx_price_ranges_product (product_id),
    CONSTRAINT fk_price_ranges_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS product_images (
    id         BIGINT       AUTO_INCREMENT PRIMARY KEY,
    product_id VARCHAR(120) NOT NULL,
    image_url  LONGTEXT     NOT NULL,
    alt        VARCHAR(200),
    CONSTRAINT fk_product_images_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS carts (
    id         BIGINT       AUTO_INCREMENT PRIMARY KEY,
    client_id  VARCHAR(100) NOT NULL UNIQUE,
    created_at DATETIME(6)  NOT NULL,
    updated_at DATETIME(6)  NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cart_items (
    id         BIGINT       AUTO_INCREMENT PRIMARY KEY,
    cart_id    BIGINT       NOT NULL,
    product_id VARCHAR(120) NOT NULL,
    quantity   INT          NOT NULL,
    UNIQUE KEY uk_cart_product (cart_id, product_id),
    CONSTRAINT fk_cart_items_cart FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
    id                             VARCHAR(50)    PRIMARY KEY,
    merchant_id                    VARCHAR(100)   NOT NULL,
    supplier_id                    VARCHAR(100)   NOT NULL,
    city                           VARCHAR(100)   NOT NULL,
    delivery_address               VARCHAR(160),
    delivery_city                  VARCHAR(100),
    delivery_phone                 VARCHAR(30),
    payment                        VARCHAR(30)    NOT NULL DEFAULT 'ON_DELIVERY',
    note                           VARCHAR(500),
    montant_total                  DECIMAL(12, 2) NOT NULL,
    statut                         VARCHAR(30)    NOT NULL DEFAULT 'PENDING',
    cancelled_by                   VARCHAR(30),
    deleted_merchant_name          VARCHAR(150),
    deleted_merchant_business_name VARCHAR(150),
    deleted_supplier_name          VARCHAR(150),
    deleted_supplier_city          VARCHAR(100),
    date_commande                  DATETIME(6)    NOT NULL,
    INDEX idx_orders_merchant (merchant_id),
    INDEX idx_orders_supplier (supplier_id),
    INDEX idx_orders_status (statut)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
    id            BIGINT         AUTO_INCREMENT PRIMARY KEY,
    order_id      VARCHAR(50)    NOT NULL,
    line_order    INT            NOT NULL,
    product_id    VARCHAR(120)   NOT NULL,
    nom_produit   VARCHAR(150)   NOT NULL,
    unit          VARCHAR(40)    NOT NULL,
    quantite      INT            NOT NULL,
    prix_unitaire DECIMAL(10, 2) NOT NULL,
    sous_total    DECIMAL(12, 2) NOT NULL,
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_history (
    order_id   VARCHAR(50)  NOT NULL,
    step_order INT          NOT NULL,
    status     VARCHAR(30)  NOT NULL,
    changed_at DATETIME(6)  NOT NULL,
    reason     VARCHAR(500),
    actor      VARCHAR(80),
    PRIMARY KEY (order_id, step_order),
    CONSTRAINT fk_order_history_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS conversations (
    id                             VARCHAR(100) PRIMARY KEY,
    type                           VARCHAR(20)  NOT NULL, -- ORDER | INQUIRY
    order_id                       VARCHAR(50),
    supplier_id                    VARCHAR(100) NOT NULL,
    merchant_id                    VARCHAR(100) NOT NULL,
    product_id                     VARCHAR(120),
    last_read_merchant_at          DATETIME(6),
    last_read_supplier_at          DATETIME(6),
    deleted_merchant_name          VARCHAR(150),
    deleted_merchant_business_name VARCHAR(150),
    deleted_supplier_name          VARCHAR(150),
    deleted_supplier_city          VARCHAR(100),
    created_at                     DATETIME(6)  NOT NULL,
    INDEX idx_conv_supplier (supplier_id),
    INDEX idx_conv_merchant (merchant_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS messages (
    id              VARCHAR(100)  PRIMARY KEY,
    conversation_id VARCHAR(100)  NOT NULL,
    sender_side     VARCHAR(20)   NOT NULL, -- merchant | supplier | system
    author_id       VARCHAR(100),
    body            VARCHAR(2000) NOT NULL,
    sent_at         DATETIME(6)   NOT NULL,
    CONSTRAINT fk_messages_conversation FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
    id              VARCHAR(120) PRIMARY KEY,
    recipient       VARCHAR(100) NOT NULL, -- 'admin' or user id
    type            VARCHAR(40)  NOT NULL,
    title           VARCHAR(160) NOT NULL,
    message         VARCHAR(500) NOT NULL,
    is_read         BOOLEAN      NOT NULL DEFAULT FALSE,
    supplier_id     VARCHAR(100),
    product_id      VARCHAR(120),
    order_id        VARCHAR(50),
    conversation_id VARCHAR(100),
    date_creation   DATETIME(6)  NOT NULL,
    INDEX idx_notifications_recipient (recipient)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS contact_messages (
    id         VARCHAR(100)  PRIMARY KEY,
    reference  VARCHAR(30)   NOT NULL UNIQUE,
    name       VARCHAR(150)  NOT NULL,
    email      VARCHAR(150)  NOT NULL,
    phone      VARCHAR(30),
    profile    VARCHAR(30)   NOT NULL,
    subject    VARCHAR(40)   NOT NULL,
    order_id   VARCHAR(50),
    message    VARCHAR(2000) NOT NULL,
    account_id VARCHAR(100),
    created_at DATETIME(6)   NOT NULL
) ENGINE=InnoDB;
