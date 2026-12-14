DROP TABLE IF EXISTS authors;
CREATE TABLE "authors" (
  "author_id" int NOT NULL AUTO_INCREMENT,
  "full_name" varchar(150) COLLATE utf8mb4_general_ci NOT NULL,
  PRIMARY KEY ("author_id")
);

DROP TABLE IF EXISTS categories;
CREATE TABLE "categories" (
  "category_id" int NOT NULL AUTO_INCREMENT,
  "category_name" varchar(80) COLLATE utf8mb4_general_ci NOT NULL,
  PRIMARY KEY ("category_id"),
  UNIQUE KEY "category_name" ("category_name")
);

DROP TABLE IF EXISTS books;
CREATE TABLE "books" (
  "book_id" int NOT NULL AUTO_INCREMENT,
  "isbn" varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  "title" varchar(200) COLLATE utf8mb4_general_ci NOT NULL,
  "author_id" int NOT NULL,
  "category_id" int NOT NULL,
  "publication_year" smallint DEFAULT NULL,
  "quantity" int NOT NULL DEFAULT 1,
  "status" varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'AVAILABLE',
  PRIMARY KEY ("book_id"),
  UNIQUE KEY "isbn" ("isbn"),
  KEY "author_id" ("author_id"),
  KEY "category_id" ("category_id"),
  CONSTRAINT "books_ibfk_1" FOREIGN KEY ("author_id") REFERENCES "authors" ("author_id"),
  CONSTRAINT "books_ibfk_2" FOREIGN KEY ("category_id") REFERENCES "categories" ("category_id")
);

DROP TABLE IF EXISTS members;
CREATE TABLE "members" (
  "member_id" int NOT NULL AUTO_INCREMENT,
  "full_name" varchar(150) COLLATE utf8mb4_general_ci NOT NULL,
  "email" varchar(180) COLLATE utf8mb4_general_ci DEFAULT NULL,
  "phone" varchar(30) COLLATE utf8mb4_general_ci DEFAULT NULL,
  "status" varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'ACTIVE',
  "student_id" varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  "department" varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  PRIMARY KEY ("member_id")
);

DROP TABLE IF EXISTS users;
CREATE TABLE "users" (
  "user_id" int NOT NULL AUTO_INCREMENT,
  "name" varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  "email" varchar(150) COLLATE utf8mb4_general_ci NOT NULL,
  "password_hash" varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  "role" enum('ADMIN','LIBRARIAN') COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'LIBRARIAN',
  "status" varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'ACTIVE',
  "full_name" varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  "password" varchar(255) COLLATE utf8mb4_general_ci NOT NULL DEFAULT '123456',
  PRIMARY KEY ("user_id"),
  UNIQUE KEY "email" ("email")
);

DROP TABLE IF EXISTS loans;
CREATE TABLE "loans" (
  "loan_id" int NOT NULL AUTO_INCREMENT,
  "book_id" int NOT NULL,
  "member_id" int NOT NULL,
  "issued_by" int NOT NULL,
  "issue_date" date NOT NULL,
  "due_date" date NOT NULL,
  "return_date" date DEFAULT NULL,
  "status" varchar(20) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'ACTIVE',
  PRIMARY KEY ("loan_id"),
  KEY "book_id" ("book_id"),
  KEY "member_id" ("member_id"),
  KEY "issued_by" ("issued_by"),
  CONSTRAINT "loans_ibfk_1" FOREIGN KEY ("book_id") REFERENCES "books" ("book_id"),
  CONSTRAINT "loans_ibfk_2" FOREIGN KEY ("member_id") REFERENCES "members" ("member_id"),
  CONSTRAINT "loans_ibfk_3" FOREIGN KEY ("issued_by") REFERENCES "users" ("user_id")
);
INSERT IGNORE INTO users (name, email, password_hash, role, status) 
VALUES ('System Admin', 'admin@gmail.com', 'admin123', 'ADMIN', 'ACTIVE');