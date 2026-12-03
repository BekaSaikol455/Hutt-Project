DROP DATABASE IF EXISTS shop;
CREATE DATABASE shop CHARACTER SET utf8mb4;
USE shop;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  status ENUM('pending','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
  address VARCHAR(300) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Sample data
INSERT INTO categories (name) VALUES ('Books'), ('Electronics'), ('Clothing');

INSERT INTO products (category_id, name, description, price, stock, image_url) VALUES
(1, 'Clean Code', 'A handbook of agile software craftsmanship.', 25.00, 20, 'https://picsum.photos/seed/book1/400/300'),
(1, 'The Pragmatic Programmer', 'Your journey to mastery.', 30.00, 15, 'https://picsum.photos/seed/book2/400/300'),
(2, 'Wireless Mouse', 'Compact mouse with 2.4 GHz receiver.', 12.50, 40, 'https://picsum.photos/seed/mouse/400/300'),
(2, 'USB-C Hub', '4-in-1 hub with HDMI and USB 3.0.', 22.00, 25, 'https://picsum.photos/seed/hub/400/300'),
(3, 'Cotton T-Shirt', 'Soft, breathable, everyday fit.', 9.99, 60, 'https://picsum.photos/seed/tshirt/400/300'),
(3, 'Hoodie', 'Warm fleece hoodie.', 28.00, 30, 'https://picsum.photos/seed/hoodie/400/300');
