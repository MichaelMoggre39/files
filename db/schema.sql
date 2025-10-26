-- Drop tables if they exist (for reset purposes)
DROP TABLE IF EXISTS files;
DROP TABLE IF EXISTS folders;

-- Create folders table
CREATE TABLE folders (
  id SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL
);

-- Create files table
CREATE TABLE files (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  size INTEGER NOT NULL,
  folder_id INTEGER NOT NULL,
  
  -- Foreign key constraint with cascade delete
  CONSTRAINT fk_folder_id 
    FOREIGN KEY (folder_id) 
    REFERENCES folders(id) 
    ON DELETE CASCADE,
  
  -- Unique constraint on name and folder_id combination
  CONSTRAINT unique_name_folder_id 
    UNIQUE (name, folder_id)
);
