CREATE DATABASE Restaurantbookingsystem;
USE Restaurantbookingsystem;


CREATE TABLE customer (
    customer_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_name VARCHAR(50) NOT NULL,
    phone INT NOT NULL
);

CREATE TABLE staff (
    staff_id INT PRIMARY KEY AUTO_INCREMENT,
    staff_name VARCHAR(50) NOT NULL,
    gender VARCHAR(10),
    phone INT NOT NULL,
    positions VARCHAR(20) NOT NULL CHECK (positions IN ('service', 'cashier', 'chef', 'manager'))
);

CREATE TABLE dining_table(
    table_number INT PRIMARY KEY,
    capacity INT NOT NULL CHECK (capacity <= 4),
    table_status VARCHAR(20) NOT NULL DEFAULT 'available' CHECK (table_status IN ('available', 'occupied', 'reserved'))
);

CREATE TABLE room (
    room_number VARCHAR(5) PRIMARY KEY,
    capacity INT NOT NULL CHECK (capacity <= 10),
    room_status VARCHAR(20) NOT NULL DEFAULT 'available' CHECK (room_status IN ('available', 'occupied', 'reserved'))
);

CREATE TABLE booking (
    booking_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    table_number INT NULL,
    room_number VARCHAR(5) NULL,
    booking_date DATETIME NOT NULL,
    number_of_guests INT NOT NULL CHECK (number_of_guests > 0),
    booking_status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (booking_status IN ('confirmed', 'cancelled', 'completed')),
    FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (table_number) REFERENCES dining_table(table_number) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (room_number) REFERENCES room(room_number) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE orders (
    order_id INT PRIMARY KEY AUTO_INCREMENT,
    staff_id INT NOT NULL,
    customer_id INT NULL,
    table_number INT NULL,
    room_number VARCHAR(5) NULL,
    order_type VARCHAR(10) NOT NULL CHECK ( order_type IN ('Takeaway', 'Dinein','Delivery')),
    order_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    kitchen_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (kitchen_status IN ('pending', 'preparing', 'ready', 'served')),
    FOREIGN KEY (staff_id) REFERENCES staff(staff_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (table_number) REFERENCES dining_table(table_number) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (room_number) REFERENCES room(room_number) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE item (
    item_id INT PRIMARY KEY AUTO_INCREMENT,
    item_name VARCHAR(50) NOT NULL,
    price DECIMAL(10, 2) NOT NULL CHECK (price > 0)
);

CREATE TABLE order_line(
    order_id INT NOT NULL,
    item_id INT NOT NULL,
    qty INT NOT NULL CHECK (qty > 0),
    unit_price DECIMAL(10, 2) NOT NULL CHECK (unit_price > 0),
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (item_id) REFERENCES item(item_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE receipt (
    receipt_id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL UNIQUE,
    issued_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    sub_total DECIMAL(10, 2) NOT NULL CHECK(sub_total > 0),
    tax_amount DECIMAL(10, 2) NULL CHECK(tax_amount > 0),
    discount DECIMAL(10,2) NULL,
    total_amount DECIMAL(10, 2) NOT NULL CHECK (total_amount > 0),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid')),
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE payment (
    payment_id INT PRIMARY KEY AUTO_INCREMENT,
    receipt_id INT NOT NULL,
    pay_amount DECIMAL(10, 2) NOT NULL CHECK (pay_amount > 0),
    method VARCHAR(20) NOT NULL CHECK (method IN ('cash', 'card', 'scan')),
    paid_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (receipt_id) REFERENCES receipt(receipt_id) ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO staff (staff_name, gender, phone, positions) VALUES
('Noun Rithy', 'Male', 39587039, 'manager'),
('Touch Chenda', 'Female', 70291817, 'cashier'),
('Heng Kosal', 'Male', 89089901, 'cashier'),
('Mao Chantha', 'Female', 31429110, 'chef'),
('Ouk Piseth', 'Male', 66722344, 'chef'),
('Phan Kunthea', 'Female', 55667651, 'chef'),
('Sam Visal', 'Male', 47295260, 'chef'),
('Tan Thida', 'Female', 30868105, 'chef'),
('Vong Veasna', 'Male', 38898923, 'chef'),
('Tha Seyha', 'Male', 55176955, 'service'),
('Vo Daly', 'Female', 23718431, 'service'),
('Luon Somunea', 'Female', 22448136, 'service'),
('Thoeun Socheata', 'Female', 60992979, 'service'),
('Long Channary', 'Female', 22981052, 'service'),
('Men Darith', 'Male', 58181396, 'service');

SELECT * FROM staff;

INSERT INTO dining_table VALUES
(01, 4, 'available'),
(02, 4, 'available'),
(03, 4, 'available'),
(04, 4, 'available'),
(05, 4, 'available'),
(06, 4, 'available'),
(07, 4, 'available'),
(08, 4, 'available'),
(09, 4, 'available'),
(10, 4, 'available'),
(11, 4, 'available'),
(12, 4, 'available');

SELECT * FROM dining_table;

INSERT INTO room VALUES
('A1', 10, 'available'),
('A2', 10, 'available'),
('A3', 10, 'available'),
('A4', 10, 'available'),
('A5', 10, 'available'),
('A6', 10, 'available');

SELECT * FROM room;

INSERT INTO item (item_name, price) VALUES
('Bai Sach Chrouk', 3.50),
('Kuy Teav Phnom Penh', 4.50),
('Nom Banh Chok', 3.50),
('Num Pang Pate', 3.00),
('Fresh Spring Rolls', 4.50),
('Fried Spring Rolls', 4.00),
('Pleah Sach Ko', 8.00),
('Fish Amok', 8.50),
('Beef Lok Lak', 9.00),
('Khmer Curry', 7.50),
('Cha Kroeung Sach Moan', 6.50),
('Lort Cha', 4.00),
('Grilled River Prawns', 14.00),
('Kampot Pepper Crab', 16.50),
('Samlor Korko', 7.00),
('Samlor Machu Kreung', 7.50),
('Morning Glory Garlic', 4.00),
('Steamed Jasmine Rice', 1.50),
('Iced Lemon Tea', 2.50),
('Iced Milk Coffee', 2.50),
('Fresh Coconut Juice', 2.50),
('Passion Fruit Soda', 3.00),
('Sugarcane Juice', 2.00),
('Mango Sticky Rice', 4.00),
('Banana Palm Cake', 3.00);

SELECT * FROM item;

INSERT INTO customer (customer_name, phone) VALUES
('Sok Dara', '072321232'),
('Chan Sophea', '077323932'),
('Mey Vanna', '097383923'),
('Kim Sreymom', '089233493'),
('Heng Pisey', '0969938939'),
('Touch Ratha', '017505025'),
('Noun Bopha', '092700999'),
('Mao Sopheak', '015358575'),
('Ouk Sreypov', '0867755889'),
('Phan Vicheka', '068865050');

SELECT * FROM customer;

INSERT INTO booking (customer_id, table_number, room_number, booking_date, number_of_guests, booking_status) VALUES
(1, 1, NULL, '2026-12-13 10:00:00', 2, 'confirmed'),
(2, 2, NULL, '2026-12-13 12:00:00', 4, 'confirmed'),
(3, NULL, 'A1', '2026-12-13 18:00:00', 8, 'confirmed'),
(4, 3, NULL, '2026-12-14 11:30:00', 3, 'confirmed'),
(5, NULL, 'A2', '2026-12-14 19:00:00', 10, 'confirmed'),
(6, 4, NULL, '2026-12-15 12:00:00', 2, 'cancelled'),
(7, NULL, 'A3', '2026-12-15 18:30:00', 6, 'completed'),
(8, 5, NULL, '2026-12-16 09:00:00', 4, 'confirmed'),
(9, NULL, 'A4', '2026-12-16 17:00:00', 9, 'confirmed'),
(10, 6, NULL, '2026-12-17 13:00:00', 3, 'confirmed');

SELECT * FROM booking;

INSERT INTO orders (staff_id, customer_id, table_number, room_number, order_type, kitchen_status) VALUES
-- Dine-in with registered customers
(10, 1, 1, NULL, 'Dinein', 'served'),
(11, 2, 2, NULL, 'Dinein', 'preparing'),
(12, 3, NULL, 'A1', 'Dinein', 'pending'),

-- Takeaway without registered customers
(13, NULL, NULL, NULL, 'Takeaway', 'ready'),
(14, 5, NULL, NULL, 'Delivery', 'preparing'),

-- Dine-in without registered customers
(15, NULL, 4, NULL, 'Dinein', 'served'),
(10, NULL, NULL, NULL, 'Takeaway', 'pending'),
(11, 8, 5, NULL, 'Dinein', 'ready'),

-- More orders
(12, 9, NULL, 'A4', 'Dinein', 'served'),
(13, NULL, NULL, NULL, 'Delivery', 'pending');

SELECT * FROM orders;

INSERT INTO order_line (order_id, item_id, qty, unit_price) VALUES
(1, 1, 2, 3.50),
(1, 19, 2, 2.50),

(2, 8, 1, 8.50),
(2, 18, 2, 1.50),

(3, 9, 2, 9.00),
(3, 17, 1, 4.00),

(4, 4, 2, 3.00),
(4, 20, 1, 2.50),

(5, 14, 1, 16.50),
(5, 13, 1, 14.00),

(6, 10, 1, 7.50),
(6, 21, 2, 2.50),

(7, 5, 2, 4.50),
(7, 22, 2, 3.00),

(8, 7, 1, 8.00),
(8, 18, 3, 1.50),

(9, 16, 2, 7.50),
(9, 23, 2, 2.00),

(10, 11, 1, 6.50),
(10, 25, 2, 3.00);

SELECT * FROM order_line;

INSERT INTO receipt (order_id, sub_total, tax_amount, discount, total_amount, status) VALUES
(1, 12.00, 1.20, 0.00, 13.20, 'paid'),
(2, 11.50, 1.15, 0.00, 12.65, 'pending'),
(3, 22.00, 2.20, 2.00, 22.20, 'paid'),
(4, 8.50, 0.85, 0.00, 9.35, 'paid'),
(5, 30.50, 3.05, 3.00, 30.55, 'pending'),
(6, 12.50, 1.25, 0.00, 13.75, 'paid'),
(7, 15.00, 1.50, 0.00, 16.50, 'paid'),
(8, 12.50, 1.25, 0.00, 13.75, 'pending'),
(9, 19.00, 1.90, 0.00, 20.90, 'paid'),
(10, 12.50, 1.25, 0.00, 13.75, 'pending');

SELECT * FROM receipt;

INSERT INTO payment (receipt_id, pay_amount, method) VALUES
(1, 13.20, 'cash'),
(3, 22.20, 'scan'),
(4, 9.35, 'card'),
(6, 13.75, 'cash'),
(7, 16.50, 'scan'),
(9, 20.90, 'card');

SELECT * FROM payment;

SELECT * FROM staff;
-- Update manager's name
UPDATE staff
SET staff_name = 'Tang Reaksa', gender = 'Female'
WHERE staff_id = 1;

SELECT * FROM item;
-- Delete an item from item table
DELETE FROM item
WHERE item_id = 12;

ALTER TABLE customer
MODIFY phone VARCHAR(15);


-- Testing Zones
INSERT INTO customer (customer_name, phone) VALUE 
('Socheat Nita', '0967667880');

SELECT* FROM customer;

INSERT INTO booking (customer_id, table_number, room_number, booking_date, number_of_guests, booking_status) VALUE 
(11, 7, NULL, '2026-12-17 19:00:00', 8, 'confirmed');
select * from booking;
-- update item name
select* from item;
UPDATE item 
SET price = 2 WHERE item_id = 4;

DELETE FROM customer
WHERE customer_id = 11;

-- ID 13 because I have deleted 2 people already => Test on delete cascade and on update cascade
INSERT INTO customer (customer_name, phone) VALUE 
('Ly Sar', '0967097880');
INSERT INTO booking (customer_id, table_number, room_number, booking_date, number_of_guests, booking_status) VALUE 
(13, 7, NULL, '2026-12-17 19:00:00', 8, 'confirmed');

-- Data Query Language
-- Display all bookings with customer information
SELECT c.customer_name,c.phone,b.table_number,b.room_number,
	   b.booking_date,b.number_of_guests,b.booking_status FROM customer c Join booking b
		ON c.customer_id =  b.booking_id;
        
-- Total Amount of each order
SELECT
    o.order_id,
    SUM(ol.qty * ol.unit_price) AS order_total
FROM orders o
JOIN order_line ol ON o.order_id = ol.order_id
GROUP BY o.order_id;

-- the most expensive menu alter
SELECT item_name, price
FROM item
ORDER BY price DESC;