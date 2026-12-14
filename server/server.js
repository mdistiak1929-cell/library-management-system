//Module : System Architecture & Backend APIs | Developed by: MD:Istiak Zaman (Id:2241081267)
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client')));

function isValidEmail(email) {
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
}

// ১. অ্যাডমিন লগইন API
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [rows] = await db.query(
            'SELECT user_id, name, email, role FROM users WHERE email = ? AND password_hash = ? AND status = "ACTIVE"',
            [email, password]
        );
        if (rows.length > 0) {
            res.json({ success: true, user: rows[0] });
        } else {
            res.status(401).json({ success: false, message: 'ইমেইল বা পাসওয়ার্ড ভুল!' });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: 'DB Error: ' + err.message });
    }
});

// ২. Master Recovery PIN দিয়ে পাসওয়ার্ড রিসেট API
app.post('/api/reset-password', async (req, res) => {
    const { email, recoveryPin, newPassword } = req.body;
    const validPin = process.env.MASTER_RECOVERY_PIN || '789456';

    if (!recoveryPin || recoveryPin !== validPin) {
        return res.status(401).json({ success: false, message: 'ভুল Master Recovery PIN দেওয়া হয়েছে!' });
    }
    if (!newPassword || newPassword.length < 4) {
        return res.status(400).json({ success: false, message: 'নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে!' });
    }

    try {
        const [rows] = await db.query('SELECT user_id FROM users WHERE email = ? AND status = "ACTIVE"', [email]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'এই ইমেইলে কোনো অ্যাডমিন অ্যাকাউন্ট পাওয়া যায়নি!' });
        }

        await db.query('UPDATE users SET password_hash = ? WHERE email = ?', [newPassword, email]);
        res.json({ success: true, message: 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে! এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'DB Error: ' + err.message });
    }
});

// ৩. ড্যাশবোর্ড স্ট্যাটাস API
app.get('/api/stats', async (req, res) => {
    try {
        const [[books]] = await db.query('SELECT COUNT(*) AS total FROM books');
        const [[members]] = await db.query('SELECT COUNT(*) AS total FROM members');
        const [[loans]] = await db.query('SELECT COUNT(*) AS total FROM loans WHERE status = "ACTIVE"');
        res.json({
            totalBooks: books.total,
            totalMembers: members.total,
            activeLoans: loans.total
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ৪. সব বইয়ের তালিকা দেখার API (quantity সহ)
app.get('/api/books', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT b.book_id, b.isbn, b.title, a.full_name AS author, c.category_name AS category, 
                   b.publication_year, b.quantity, b.status
            FROM books b
            JOIN authors a ON b.author_id = a.author_id
            JOIN categories c ON b.category_id = c.category_id
            ORDER BY b.book_id DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ৫. নতুন বই যোগ করার API (quantity সহ)
app.post('/api/books', async (req, res) => {
    const { isbn, title, author, category, publication_year, quantity } = req.body;
    const qty = parseInt(quantity) > 0 ? parseInt(quantity) : 1;
    const bookStatus = qty > 0 ? 'AVAILABLE' : 'OUT_OF_STOCK';

    try {
        let [authorRows] = await db.query('SELECT author_id FROM authors WHERE full_name = ?', [author.trim()]);
        let authorId = authorRows.length ? authorRows[0].author_id : (await db.query('INSERT INTO authors (full_name) VALUES (?)', [author.trim()]))[0].insertId;

        let [catRows] = await db.query('SELECT category_id FROM categories WHERE category_name = ?', [category.trim()]);
        let categoryId = catRows.length ? catRows[0].category_id : (await db.query('INSERT INTO categories (category_name) VALUES (?)', [category.trim()]))[0].insertId;

        await db.query(
            'INSERT INTO books (isbn, title, author_id, category_id, publication_year, quantity, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [isbn.trim(), title.trim(), authorId, categoryId, publication_year, qty, bookStatus]
        );
        res.json({ success: true, message: 'নতুন বই সফলভাবে যোগ হয়েছে!' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ৬. বই এডিট (Edit Book & Update Quantity) করার API
app.put('/api/books/:id', async (req, res) => {
    const bookId = req.params.id;
    const { isbn, title, author, category, publication_year, quantity } = req.body;
    const qty = parseInt(quantity) >= 0 ? parseInt(quantity) : 0;
    const bookStatus = qty > 0 ? 'AVAILABLE' : 'OUT_OF_STOCK';

    try {
        let [authorRows] = await db.query('SELECT author_id FROM authors WHERE full_name = ?', [author.trim()]);
        let authorId = authorRows.length ? authorRows[0].author_id : (await db.query('INSERT INTO authors (full_name) VALUES (?)', [author.trim()]))[0].insertId;

        let [catRows] = await db.query('SELECT category_id FROM categories WHERE category_name = ?', [category.trim()]);
        let categoryId = catRows.length ? catRows[0].category_id : (await db.query('INSERT INTO categories (category_name) VALUES (?)', [category.trim()]))[0].insertId;

        await db.query(
            'UPDATE books SET isbn = ?, title = ?, author_id = ?, category_id = ?, publication_year = ?, quantity = ?, status = ? WHERE book_id = ?',
            [isbn.trim(), title.trim(), authorId, categoryId, publication_year, qty, bookStatus, bookId]
        );
        res.json({ success: true, message: 'বইয়ের তথ্য ও কপি সংখ্যা আপডেট হয়েছে!' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ৭. বই ডিলিট (Delete Book) করার API
app.delete('/api/books/:id', async (req, res) => {
    const bookId = req.params.id;
    try {
        const [activeLoans] = await db.query('SELECT loan_id FROM loans WHERE book_id = ? AND status = "ACTIVE"', [bookId]);
        if (activeLoans.length > 0) {
            return res.status(400).json({ success: false, message: 'এই বইটি বর্তমানে ইস্যু করা আছে, তাই ডিলিট করা যাবে না!' });
        }
        await db.query('DELETE FROM books WHERE book_id = ?', [bookId]);
        res.json({ success: true, message: 'বইটি ডিলিট করা হয়েছে!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'এই বইয়ের পুরোনো লোন রেকর্ড থাকায় ডিলিট করা যাচ্ছে না।' });
    }
});

// ৮. সব মেম্বার ও তাদের Active Loans সংখ্যা দেখার API
app.get('/api/members', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT m.*, 
                   (SELECT COUNT(*) FROM loans l WHERE l.member_id = m.member_id AND l.status = 'ACTIVE') AS active_loans
            FROM members m
            ORDER BY m.member_id ASC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ৯. নতুন মেম্বার যোগ করার API
app.post('/api/members', async (req, res) => {
    const { student_id, full_name, email, phone, department } = req.body;
    if (!isValidEmail(email)) {
        return res.status(400).json({ success: false, message: 'সঠিক ইমেইল ঠিকানা দিন!' });
    }
    try {
        await db.query(
            'INSERT INTO members (student_id, full_name, email, phone, department) VALUES (?, ?, ?, ?, ?)',
            [
                student_id ? student_id.trim() : null,
                full_name.trim(),
                email.trim(),
                phone.trim(),
                department ? department.trim() : null
            ]
        );
        res.json({ success: true, message: 'নতুন মেম্বার সফলভাবে যোগ হয়েছে!' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ১০. মেম্বার এডিট (Edit Member) করার API
app.put('/api/members/:id', async (req, res) => {
    const memberId = req.params.id;
    const { student_id, full_name, email, phone, department } = req.body;
    if (!isValidEmail(email)) {
        return res.status(400).json({ success: false, message: 'সঠিক ইমেইল ঠিকানা দিন!' });
    }
    try {
        await db.query(
            'UPDATE members SET student_id = ?, full_name = ?, email = ?, phone = ?, department = ? WHERE member_id = ?',
            [
                student_id ? student_id.trim() : null,
                full_name.trim(),
                email.trim(),
                phone.trim(),
                department ? department.trim() : null,
                memberId
            ]
        );
        res.json({ success: true, message: 'মেম্বারের তথ্য আপডেট হয়েছে!' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ১১. মেম্বার ডিলিট করার API
app.delete('/api/members/:id', async (req, res) => {
    const memberId = req.params.id;
    try {
        await db.query('DELETE FROM members WHERE member_id = ?', [memberId]);
        res.json({ success: true, message: 'মেম্বার ডিলিট করা হয়েছে!' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'এই মেম্বারের লোন রেকর্ড থাকায় ডিলিট করা যাচ্ছে না।' });
    }
});

// ১২. সব ইস্যু ও রিটার্ন রেকর্ড (Loans) দেখার API (ফোন নম্বর সহ)
app.get('/api/loans', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT l.loan_id, b.title AS book_title, b.isbn, m.full_name AS member_name, m.phone AS member_phone,
                   u.name AS issued_by_name, l.issue_date, l.due_date, l.return_date, l.status
            FROM loans l
            JOIN books b ON l.book_id = b.book_id
            JOIN members m ON l.member_id = m.member_id
            JOIN users u ON l.issued_by = u.user_id
            ORDER BY l.loan_id DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ১৩. নতুন বই ইস্যু করার API (Quantity ১ কমবে)
app.post('/api/loans', async (req, res) => {
    const { book_id, member_id, issued_by, due_date } = req.body;
    if (!book_id || !member_id || !issued_by || !due_date) {
        return res.status(400).json({ success: false, message: 'সবগুলো ঘর পূরণ করুন!' });
    }
    try {
        const [bookCheck] = await db.query('SELECT quantity FROM books WHERE book_id = ?', [book_id]);
        if (bookCheck.length === 0 || bookCheck[0].quantity <= 0) {
            return res.status(400).json({ success: false, message: 'এই বইটির কোনো কপি বর্তমানে স্টকে নেই!' });
        }

        const newQty = bookCheck[0].quantity - 1;
        const newStatus = newQty > 0 ? 'AVAILABLE' : 'OUT_OF_STOCK';

        await db.query(
            'INSERT INTO loans (book_id, member_id, issued_by, issue_date, due_date, status) VALUES (?, ?, ?, CURDATE(), ?, "ACTIVE")',
            [book_id, member_id, issued_by, due_date]
        );
        await db.query('UPDATE books SET quantity = ?, status = ? WHERE book_id = ?', [newQty, newStatus, book_id]);

        res.json({ success: true, message: 'বইটি সফলভাবে ইস্যু করা হয়েছে!' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ১৪. বই ফেরত নেওয়া করার API (Quantity ১ বাড়বে)
app.put('/api/loans/:id/return', async (req, res) => {
    const loanId = req.params.id;
    try {
        const [loanRows] = await db.query('SELECT book_id, status FROM loans WHERE loan_id = ?', [loanId]);
        if (loanRows.length === 0 || loanRows[0].status !== 'ACTIVE') {
            return res.status(400).json({ success: false, message: 'এই লোনটি ইতিমধ্যে ফেরত নেওয়া হয়েছে!' });
        }
        const bookId = loanRows[0].book_id;
        await db.query('UPDATE loans SET return_date = CURDATE(), status = "RETURNED" WHERE loan_id = ?', [loanId]);
        await db.query('UPDATE books SET quantity = quantity + 1, status = "AVAILABLE" WHERE book_id = ?', [bookId]);

        res.json({ success: true, message: 'বইটি সফলভাবে ফেরত নেওয়া হয়েছে!' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ১৫. নির্দিষ্ট একটি লোন রেকর্ড ডিলিট করার API (Active লোন ডিলিট হলে Quantity ১ বাড়বে)
app.delete('/api/loans/:id', async (req, res) => {
    const loanId = req.params.id;
    try {
        const [loanRows] = await db.query('SELECT book_id, status FROM loans WHERE loan_id = ?', [loanId]);
        if (loanRows.length === 0) {
            return res.status(404).json({ success: false, message: 'রেকর্ডটি পাওয়া যায়নি!' });
        }
        if (loanRows[0].status === 'ACTIVE') {
            await db.query('UPDATE books SET quantity = quantity + 1, status = "AVAILABLE" WHERE book_id = ?', [loanRows[0].book_id]);
        }
        await db.query('DELETE FROM loans WHERE loan_id = ?', [loanId]);
        res.json({ success: true, message: 'লোন রেকর্ডটি ডিলিট করা হয়েছে!' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ১৬. সব লোন রেকর্ড একসাথে ডিলিট (Clear All) করার API
app.delete('/api/loans', async (req, res) => {
    try {
        const [activeLoans] = await db.query('SELECT book_id, COUNT(*) AS cnt FROM loans WHERE status = "ACTIVE" GROUP BY book_id');
        for (const item of activeLoans) {
            await db.query('UPDATE books SET quantity = quantity + ?, status = "AVAILABLE" WHERE book_id = ?', [item.cnt, item.book_id]);
        }
        await db.query('DELETE FROM loans');
        res.json({ success: true, message: 'সব লোন রেকর্ড সফলভাবে ডিলিট করা হয়েছে!' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// সার্ভার চালুর সময় ডিফল্ট অ্যাডমিন অ্যাকাউন্ট নিশ্চিত করার ফাংশন
async function ensureDefaultAdmin() {
    try {
        const [existing] = await db.query('SELECT user_id FROM users WHERE email = ?', ['admin@gmail.com']);
        if (existing.length === 0) {
            await db.query(
                'INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
                ['System Admin', 'admin@gmail.com', 'admin123', 'ADMIN', 'ACTIVE']
            );
            console.log('Default admin account ready: admin@gmail.com / admin123');
        }
    } catch (err) {
        console.error('Default admin setup error:', err.message);
    }
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
    await ensureDefaultAdmin();
    console.log(`Server running at http://localhost:${PORT}`);
});
