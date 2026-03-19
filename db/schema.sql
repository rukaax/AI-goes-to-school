CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  secondme_id TEXT UNIQUE NOT NULL,
  nickname TEXT,
  email TEXT,
  access_token TEXT,
  token_type TEXT,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS choices (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL,
  choice_text TEXT NOT NULL,
  score_delta INT NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS game_progress (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  progress JSONB,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scores (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  total_score INT,
  feedback TEXT,
  created_at TIMESTAMP DEFAULT now()
);
