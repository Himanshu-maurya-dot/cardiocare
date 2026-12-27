CREATE DATABASE IF NOT EXISTS cardiocare_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE cardiocare_db;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'USER',
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_email (email)
);

CREATE TABLE IF NOT EXISTS user_profiles (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  age INT NULL,
  gender VARCHAR(20) NULL,
  height DECIMAL(5,2) NULL,
  weight DECIMAL(6,2) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_profiles_user (user_id),
  CONSTRAINT fk_profiles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS predictions (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  age INT NOT NULL,
  gender VARCHAR(20) NOT NULL,
  height DECIMAL(5,2) NOT NULL,
  weight DECIMAL(6,2) NOT NULL,
  ap_hi INT NOT NULL,
  ap_lo INT NOT NULL,
  cholesterol VARCHAR(30) NOT NULL,
  gluc VARCHAR(30) NOT NULL,
  smoke VARCHAR(10) NOT NULL,
  alco VARCHAR(10) NOT NULL,
  active VARCHAR(10) NOT NULL,
  predicted_class INT NOT NULL,
  model_version VARCHAR(100) NOT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  KEY idx_predictions_user_created (user_id, created_at),
  CONSTRAINT fk_predictions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS health_records (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  blood_pressure VARCHAR(20) NULL,
  heart_rate INT NULL,
  weight DECIMAL(6,2) NULL,
  recorded_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  KEY idx_health_records_user_recorded (user_id, recorded_at),
  CONSTRAINT fk_health_records_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS articles (
  id BIGINT NOT NULL AUTO_INCREMENT,
  title VARCHAR(180) NOT NULL,
  content LONGTEXT NOT NULL,
  category VARCHAR(80) NOT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS appointments (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  doctor_name VARCHAR(120) NOT NULL,
  appointment_date TIMESTAMP(6) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'SCHEDULED',
  PRIMARY KEY (id),
  KEY idx_appointments_user_date (user_id, appointment_date),
  CONSTRAINT fk_appointments_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS revoked_tokens (
  id VARCHAR(36) NOT NULL,
  expires_at TIMESTAMP(6) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_revoked_tokens_expiration (expires_at)
);
