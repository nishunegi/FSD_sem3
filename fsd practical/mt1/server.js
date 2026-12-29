
const express = require("express");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

let books = [
    {
        id: 1,
        title: "The Alchemist",
        author: "Paulo Coelho",
        category: "Fiction"
    },
    {
        id: 2,
        title: "Wings of Fire",
        author: "A.P.J. Abdul Kalam",
        category: "Autobiography"
    },
    {
        id: 3,
        title: "Atomic Habits",
        author: "James Clear",
        category: "Self-help"
    }
];

let id = 4;

// ADD BOOK
app.post("/add", (req, res) => {
    const { title, author, category } = req.body;

    if (!title || !author || !category) {
        return res.status(400).send("All fields are required");
    }

    const book = {
        id: id++,
        title,
        author,
        category
    };

    books.push(book);

    res.send("Book added successfully");
});

// DISPLAY BOOKS
app.get("/books", (req, res) => {
    res.json(books);
});

// UPDATE BOOK
app.put("/update/:id", (req, res) => {
    let book = books.find(b => b.id === Number(req.params.id));

    if (!book) {
        return res.status(404).send("Book not found");
    }

    const { title, author, category } = req.body;

    if (!title || !author || !category) {
        return res.status(400).send("All fields are required");
    }

    book.title = title;
    book.author = author;
    book.category = category;

    res.send("Book updated successfully");
});

// DELETE BOOK
app.delete("/delete/:id", (req, res) => {
    let oldLength = books.length;

    books = books.filter(
        b => b.id !== Number(req.params.id)
    );

    if (books.length === oldLength) {
        return res.status(404).send("Book not found");
    }

    res.send("Book deleted successfully");
});

// START SERVER
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
