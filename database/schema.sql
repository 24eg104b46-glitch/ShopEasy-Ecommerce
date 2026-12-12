CREATE DATABASE IF NOT EXISTS codealpha_ecommerce;
USE codealpha_ecommerce;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  image VARCHAR(500),
  category VARCHAR(100),
  stock INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT INTO products (name, description, price, image, category, stock)
SELECT 'Wireless Headphones', 'Comfortable wireless headphones for everyday use.', 1499.00,
'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700', 'Electronics', 15
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Wireless Headphones');

INSERT INTO products (name, description, price, image, category, stock)
SELECT 'Classic Watch', 'A simple and stylish everyday watch.', 2199.00,
'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700', 'Accessories', 10
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Classic Watch');

INSERT INTO products (name, description, price, image, category, stock)
SELECT 'Running Shoes', 'Lightweight shoes for daily activities.', 1899.00,
'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700', 'Fashion', 12
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Running Shoes');
