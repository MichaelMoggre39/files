import db from "#db/client";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  // Clear existing data
  await db.query('DELETE FROM files');
  await db.query('DELETE FROM folders');
  
  // Reset sequences
  await db.query('ALTER SEQUENCE folders_id_seq RESTART WITH 1');
  await db.query('ALTER SEQUENCE files_id_seq RESTART WITH 1');
  
  // Create 3 folders
  const folders = [
    { name: 'Documents' },
    { name: 'Images' },
    { name: 'Music' }
  ];
  
  const folderIds = [];
  
  for (const folder of folders) {
    const result = await db.query(
      'INSERT INTO folders (name) VALUES ($1) RETURNING id',
      [folder.name]
    );
    folderIds.push(result.rows[0].id);
  }
  
  // Create at least 5 files for each folder
  const files = [
    // Documents folder files
    { name: 'resume.pdf', size: 1024, folder_id: folderIds[0] },
    { name: 'cover_letter.docx', size: 512, folder_id: folderIds[0] },
    { name: 'presentation.pptx', size: 2048, folder_id: folderIds[0] },
    { name: 'spreadsheet.xlsx', size: 768, folder_id: folderIds[0] },
    { name: 'notes.txt', size: 256, folder_id: folderIds[0] },
    
    // Images folder files
    { name: 'vacation.jpg', size: 3072, folder_id: folderIds[1] },
    { name: 'family.png', size: 2560, folder_id: folderIds[1] },
    { name: 'sunset.gif', size: 1536, folder_id: folderIds[1] },
    { name: 'logo.svg', size: 128, folder_id: folderIds[1] },
    { name: 'screenshot.bmp', size: 4096, folder_id: folderIds[1] },
    
    // Music folder files
    { name: 'song1.mp3', size: 5120, folder_id: folderIds[2] },
    { name: 'album.flac', size: 8192, folder_id: folderIds[2] },
    { name: 'podcast.wav', size: 6144, folder_id: folderIds[2] },
    { name: 'ringtone.m4a', size: 1024, folder_id: folderIds[2] },
    { name: 'audiobook.ogg', size: 7168, folder_id: folderIds[2] }
  ];
  
  for (const file of files) {
    await db.query(
      'INSERT INTO files (name, size, folder_id) VALUES ($1, $2, $3)',
      [file.name, file.size, file.folder_id]
    );
  }
}
