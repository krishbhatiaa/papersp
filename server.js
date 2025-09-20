const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
const app = express();
const PORT = 5000;

admin.initializeApp({
  credential: admin.credential.cert(require('./firebase-service-account.json')),
  storageBucket: 'YOUR_PROJECT_ID.appspot.com'
});

const db = admin.firestore();
const bucket = admin.storage().bucket();

app.use(cors());
app.use(express.json());

app.post('/api/order', async (req, res) => {
  try {
    const { fileName, fileBase64, printType, sideType, binding, notes, address } = req.body;
    const buffer = Buffer.from(fileBase64, 'base64');
    const file = bucket.file(`orders/${Date.now()}_${fileName}`);
    await file.save(buffer, { contentType: 'application/pdf' });
    const [url] = await file.getSignedUrl({ action: 'read', expires: '03-01-2500' });

    const order = { fileURL: url, printType, sideType, binding, notes, address, created: admin.firestore.FieldValue.serverTimestamp(), status: 'Pending' };
    const doc = await db.collection('orders').add(order);

    res.json({ id: doc.id, order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));