-- NADSOFT Business Listing & Rating System

CREATE DATABASE IF NOT EXISTS nadsoft;
USE nadsoft;

CREATE TABLE IF NOT EXISTS businesses (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(150) NOT NULL,
    address     VARCHAR(255) NOT NULL,
    phone       VARCHAR(20)  NOT NULL,
    email       VARCHAR(150) NOT NULL,
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- one business -> many ratings
CREATE TABLE IF NOT EXISTS ratings (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    business_id  INT          NOT NULL,
    name         VARCHAR(150) NOT NULL,
    email        VARCHAR(150) NOT NULL,
    phone        VARCHAR(20)  NOT NULL,
    rating       DECIMAL(2,1) NOT NULL,
    created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
);

INSERT INTO businesses (name, address, phone, email) VALUES
('Sharma Electronics',  '12 MG Road, Pune',     '9876543210', 'contact@sharmaelectronics.com'),
('Green Leaf Cafe',     '45 FC Road, Pune',     '9123456780', 'hello@greenleafcafe.in'),
('Apex Fitness Studio', '78 Baner Road, Pune',  '9988776655', 'info@apexfitness.com');
