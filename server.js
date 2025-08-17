require('dotenv').config();
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const { sql, getPool } = require('./db');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

/* ------------------- API ------------------- */

// Blocks list
app.get('/api/blocks', async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query('SELECT BlockID, Name FROM HostelBlocks ORDER BY Name');
    res.json({ ok: true, data: r.recordset });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// Apply
app.post('/api/apply', async (req, res) => {
  const { fullName, email, department, year, gender, blockId, roomType } = req.body || {};
  if(!email || !blockId) return res.status(400).json({ ok:false, error: 'Missing required fields'});
  try {
    const pool = await getPool();
    // ensure student
    const s = await pool.request().input('email', sql.NVarChar(120), email)
      .query('SELECT StudentID FROM Students WHERE Email=@email');
    let sid = s.recordset[0]?.StudentID;
    if(!sid){
      const ins = await pool.request()
        .input('FullName', sql.NVarChar(100), fullName || email)
        .input('Email', sql.NVarChar(120), email)
        .input('Dept', sql.NVarChar(60), department || null)
        .input('Year', sql.Int, year ? parseInt(year) : null)
        .input('Gender', sql.NVarChar(10), gender || null)
        .query('INSERT INTO Students(FullName,Email,Department,[Year],Gender) OUTPUT INSERTED.StudentID VALUES(@FullName,@Email,@Dept,@Year,@Gender)');
      sid = ins.recordset[0].StudentID;
    }
    // block name
    const b = await pool.request().input('bid', sql.Int, parseInt(blockId))
      .query('SELECT Name FROM HostelBlocks WHERE BlockID=@bid');
    const blockName = b.recordset[0]?.Name || null;

    await pool.request()
      .input('sid', sql.Int, sid)
      .input('prefBlock', sql.NVarChar(50), blockName)
      .input('prefType', sql.NVarChar(50), roomType || null)
      .query('INSERT INTO Applications(StudentID, PreferredBlock, PreferredRoomType) VALUES(@sid, @prefBlock, @prefType)');

    res.json({ ok: true, message: 'Application submitted' });
  } catch(e){
    res.status(500).json({ ok:false, error: e.message });
  }
});

// Status by email
app.get('/api/status', async (req, res) => {
  const email = req.query.email;
  if(!email) return res.status(400).json({ ok:false, error:'email required' });
  try {
    const pool = await getPool();
    const r = await pool.request().input('email', sql.NVarChar(120), email).query(`
      SELECT a.ApplicationID, a.Status, a.AppliedDate, a.AllocatedBedID,
             b.BedLabel, r.RoomNumber, hb.Name AS BlockName
      FROM Applications a
      JOIN Students s ON s.StudentID = a.StudentID
      LEFT JOIN Beds b ON b.BedID = a.AllocatedBedID
      LEFT JOIN Rooms r ON r.RoomID = b.RoomID
      LEFT JOIN HostelBlocks hb ON hb.BlockID = r.BlockID
      WHERE s.Email=@email
      ORDER BY a.AppliedDate DESC
    `);
    res.json({ ok:true, data: r.recordset });
  } catch(e){
    res.status(500).json({ ok:false, error: e.message });
  }
});

// Admin: list pending
app.get('/api/admin/pending', async (req, res) => {
  const key = req.query.key;
  if(!key || key !== process.env.ADMIN_KEY) return res.status(401).json({ ok:false, error: 'unauthorized' });
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT a.ApplicationID, s.FullName, s.Email, a.PreferredBlock, a.AppliedDate
      FROM Applications a
      JOIN Students s ON s.StudentID = a.StudentID
      WHERE a.Status='Pending' ORDER BY a.AppliedDate ASC
    `);
    res.json({ ok:true, data: r.recordset });
  } catch(e){
    res.status(500).json({ ok:false, error: e.message });
  }
});

// Admin: allocate
app.post('/api/admin/allocate', async (req, res) => {
  const key = req.query.key;
  const { applicationId } = req.body || {};
  if(!key || key !== process.env.ADMIN_KEY) return res.status(401).json({ ok:false, error: 'unauthorized' });
  if(!applicationId) return res.status(400).json({ ok:false, error: 'applicationId required' });
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('ApplicationID', sql.Int, parseInt(applicationId))
      .input('UsePreferred', sql.Bit, true)
      .execute('dbo.AllocateBed');
    const out = result.recordset?.[0];
    res.json({ ok:true, result: out });
  } catch(e){
    res.status(500).json({ ok:false, error: e.message });
  }
});

/* --------------- Start server --------------- */
app.listen(PORT, () => console.log('Hostel demo server running on port ' + PORT));
