const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 5000;


// =====================================================
// MYSQL CONNECTION
// =====================================================

const db = mysql.createConnection({

    host: "localhost",
    user: "root",
    password: "",
    database: "shop_management"

});


db.connect((err) => {

    if (err) {

        console.log(
            "Database connection failed:",
            err.message
        );

    } else {

        console.log(
            "MySQL database connected successfully!"
        );

    }

});


// =====================================================
// HOME
// =====================================================

app.get("/", (req, res) => {

    res.send(
        "Shop Management System Backend is running!"
    );

});


// =====================================================
// LOGIN
// =====================================================

app.post("/login", (req, res) => {

    const {
        email,
        password
    } = req.body;


    if (!email || !password) {

        return res.status(400).json({

            message:
                "Email and password are required"

        });

    }


    const sql = `

        SELECT
            id,
            name,
            email,
            role

        FROM users

        WHERE email = ?
        AND password = ?

    `;


    db.query(
        sql,
        [email, password],
        (err, results) => {

            if (err) {

                console.log(err);

                return res.status(500).json({

                    message:
                        "Login failed"

                });

            }


            if (results.length === 0) {

                return res.status(401).json({

                    message:
                        "Invalid email or password"

                });

            }


            res.json({

                message:
                    "Login successful",

                user:
                    results[0]

            });

        }
    );

});


// =====================================================
// USERS - GET ALL
// ADMIN ONLY
// =====================================================

app.get("/users", (req, res) => {

    const requesterRole =
        req.headers["requester-role"];


    if (requesterRole !== "admin") {

        return res.status(403).json({

            message:
                "Access denied. Admin only."

        });

    }


    const sql = `

        SELECT
            id,
            name,
            email,
            role,
            created_at

        FROM users

        ORDER BY id DESC

    `;


    db.query(
        sql,
        (err, results) => {

            if (err) {

                console.log(err);

                return res.status(500).json({

                    message:
                        "Failed to fetch users"

                });

            }


            res.json(results);

        }
    );

});


// =====================================================
// USERS - ADD USER
// ADMIN ONLY
// =====================================================

app.post("/users", (req, res) => {

    const {

        name,
        email,
        password,
        role,
        requesterRole

    } = req.body;


    if (requesterRole !== "admin") {

        return res.status(403).json({

            message:
                "Access denied. Only admin can add users."

        });

    }


    if (!name || !email || !password) {

        return res.status(400).json({

            message:
                "Name, email and password are required"

        });

    }


    const userRole =
        role || "user";


    const sql = `

        INSERT INTO users
        (
            name,
            email,
            password,
            role
        )

        VALUES (?, ?, ?, ?)

    `;


    db.query(

        sql,

        [
            name,
            email,
            password,
            userRole
        ],

        (err, result) => {

            if (err) {

                console.log(err);


                if (
                    err.code ===
                    "ER_DUP_ENTRY"
                ) {

                    return res.status(409).json({

                        message:
                            "Email already exists"

                    });

                }


                return res.status(500).json({

                    message:
                        "Failed to add user"

                });

            }


            res.status(201).json({

                message:
                    "User account created successfully",

                userId:
                    result.insertId

            });

        }

    );

});


// =====================================================
// USERS - DELETE USER
// ADMIN ONLY
// =====================================================

app.delete("/users/:id", (req, res) => {

    const {

        requesterRole,
        requesterId

    } = req.body;


    if (requesterRole !== "admin") {

        return res.status(403).json({

            message:
                "Access denied. Only admin can delete users."

        });

    }


    const { id } =
        req.params;


    if (
        Number(id) ===
        Number(requesterId)
    ) {

        return res.status(403).json({

            message:
                "You cannot delete your own admin account."

        });

    }


    const sql = `

        DELETE FROM users
        WHERE id = ?

    `;


    db.query(
        sql,
        [id],
        (err, result) => {

            if (err) {

                console.log(err);

                return res.status(500).json({

                    message:
                        "Failed to delete user"

                });

            }


            if (
                result.affectedRows === 0
            ) {

                return res.status(404).json({

                    message:
                        "User not found"

                });

            }


            res.json({

                message:
                    "User deleted successfully"

            });

        }
    );

});


// =====================================================
// PRODUCTS - GET ALL
// USER + ADMIN
// =====================================================

app.get("/products", (req, res) => {

    const sql = `

        SELECT *
        FROM products
        ORDER BY id DESC

    `;


    db.query(
        sql,
        (err, results) => {

            if (err) {

                console.log(err);

                return res.status(500).json({

                    message:
                        "Failed to fetch products"

                });

            }


            res.json(results);

        }
    );

});


// =====================================================
// PRODUCTS - ADD
// USER + ADMIN
// =====================================================

app.post("/products", (req, res) => {

    const {

        products_name,
        brand,
        category,
        quantity,
        buying_price,
        selling_price,
        supplier,
        barcode

    } = req.body;


    if (

        !products_name ||
        !brand ||
        !category ||
        quantity === undefined ||
        buying_price === undefined ||
        selling_price === undefined ||
        !supplier ||
        !barcode

    ) {

        return res.status(400).json({

            message:
                "All product fields are required"

        });

    }


    const sql = `

        INSERT INTO products
        (
            products_name,
            brand,
            category,
            quantity,
            buying_price,
            selling_price,
            supplier,
            barcode
        )

        VALUES (?, ?, ?, ?, ?, ?, ?, ?)

    `;


    const values = [

        products_name,
        brand,
        category,
        quantity,
        buying_price,
        selling_price,
        supplier,
        barcode

    ];


    db.query(
        sql,
        values,
        (err, result) => {

            if (err) {

                console.log(err);


                if (
                    err.code ===
                    "ER_DUP_ENTRY"
                ) {

                    return res.status(409).json({

                        message:
                            "Barcode already exists"

                    });

                }


                return res.status(500).json({

                    message:
                        "Failed to add product"

                });

            }


            res.status(201).json({

                message:
                    "Product added successfully",

                productId:
                    result.insertId

            });

        }
    );

});


// =====================================================
// PRODUCTS - UPDATE
// ADMIN ONLY
// =====================================================

app.put("/products/:id", (req, res) => {

    const {
        requesterRole
    } = req.body;


    if (requesterRole !== "admin") {

        return res.status(403).json({

            message:
                "Access denied. Only admin can update products."

        });

    }


    const { id } =
        req.params;


    const {

        products_name,
        brand,
        category,
        quantity,
        buying_price,
        selling_price,
        supplier,
        barcode

    } = req.body;


    const sql = `

        UPDATE products

        SET

            products_name = ?,
            brand = ?,
            category = ?,
            quantity = ?,
            buying_price = ?,
            selling_price = ?,
            supplier = ?,
            barcode = ?

        WHERE id = ?

    `;


    const values = [

        products_name,
        brand,
        category,
        quantity,
        buying_price,
        selling_price,
        supplier,
        barcode,
        id

    ];


    db.query(
        sql,
        values,
        (err, result) => {

            if (err) {

                console.log(err);

                return res.status(500).json({

                    message:
                        "Failed to update product"

                });

            }


            if (
                result.affectedRows === 0
            ) {

                return res.status(404).json({

                    message:
                        "Product not found"

                });

            }


            res.json({

                message:
                    "Product updated successfully"

            });

        }
    );

});


// =====================================================
// PRODUCTS - DELETE
// ADMIN ONLY
// =====================================================

app.delete("/products/:id", (req, res) => {

    const {
        requesterRole
    } = req.body;


    if (requesterRole !== "admin") {

        return res.status(403).json({

            message:
                "Access denied. Only admin can delete products."

        });

    }


    const { id } =
        req.params;


    const sql = `

        DELETE FROM products
        WHERE id = ?

    `;


    db.query(
        sql,
        [id],
        (err, result) => {

            if (err) {

                console.log(err);

                return res.status(500).json({

                    message:
                        "Failed to delete product"

                });

            }


            if (
                result.affectedRows === 0
            ) {

                return res.status(404).json({

                    message:
                        "Product not found"

                });

            }


            res.json({

                message:
                    "Product deleted successfully"

            });

        }
    );

});


// =====================================================
// STOCK IN
// USER + ADMIN
// =====================================================

app.post("/stock/in", (req, res) => {

    const {

        barcode,
        quantity,
        buying_price

    } = req.body;


    if (!barcode || !quantity) {

        return res.status(400).json({

            message:
                "Barcode and quantity are required"

        });

    }


    const findProduct = `

        SELECT *
        FROM products
        WHERE barcode = ?

    `;


    db.query(
        findProduct,
        [barcode],
        (err, results) => {

            if (err) {

                console.log(err);

                return res.status(500).json({

                    message:
                        "Failed to find product"

                });

            }


            if (
                results.length === 0
            ) {

                return res.status(404).json({

                    message:
                        "Product not found"

                });

            }


            const product =
                results[0];


            const newQuantity =

                Number(product.quantity) +
                Number(quantity);


            const updateProduct = `

                UPDATE products

                SET quantity = ?

                WHERE id = ?

            `;


            db.query(

                updateProduct,

                [
                    newQuantity,
                    product.id
                ],

                (err) => {

                    if (err) {

                        console.log(err);

                        return res.status(500).json({

                            message:
                                "Failed to update stock"

                        });

                    }


                    const transactionSql = `

                        INSERT INTO stock_transactions
                        (
                            product_id,
                            transaction_type,
                            quantity,
                            buying_price,
                            selling_price
                        )

                        VALUES
                        (
                            ?,
                            'IN',
                            ?,
                            ?,
                            ?
                        )

                    `;


                    const values = [

                        product.id,

                        quantity,

                        buying_price ||
                            product.buying_price,

                        product.selling_price

                    ];


                    db.query(

                        transactionSql,

                        values,

                        (err) => {

                            if (err) {

                                console.log(err);

                                return res.status(500).json({

                                    message:
                                        "Stock updated but transaction failed"

                                });

                            }


                            res.json({

                                message:
                                    "Stock added successfully",

                                product:
                                    product.products_name,

                                quantityAdded:
                                    quantity,

                                currentStock:
                                    newQuantity

                            });

                        }

                    );

                }

            );

        }
    );

});


// =====================================================
// STOCK OUT
// USER + ADMIN
// =====================================================

app.post("/stock/out", (req, res) => {

    const {

        barcode,
        quantity

    } = req.body;


    if (!barcode || !quantity) {

        return res.status(400).json({

            message:
                "Barcode and quantity are required"

        });

    }


    const findProduct = `

        SELECT *
        FROM products
        WHERE barcode = ?

    `;


    db.query(
        findProduct,
        [barcode],
        (err, results) => {

            if (err) {

                console.log(err);

                return res.status(500).json({

                    message:
                        "Failed to find product"

                });

            }


            if (
                results.length === 0
            ) {

                return res.status(404).json({

                    message:
                        "Product not found"

                });

            }


            const product =
                results[0];


            const currentStock =
                Number(product.quantity);


            const requestedQuantity =
                Number(quantity);


            if (
                requestedQuantity >
                currentStock
            ) {

                return res.status(400).json({

                    message:
                        "Not enough stock available"

                });

            }


            const newQuantity =

                currentStock -
                requestedQuantity;


            const updateProduct = `

                UPDATE products

                SET quantity = ?

                WHERE id = ?

            `;


            db.query(

                updateProduct,

                [
                    newQuantity,
                    product.id
                ],

                (err) => {

                    if (err) {

                        console.log(err);

                        return res.status(500).json({

                            message:
                                "Failed to update stock"

                        });

                    }


                    const transactionSql = `

                        INSERT INTO stock_transactions
                        (
                            product_id,
                            transaction_type,
                            quantity,
                            buying_price,
                            selling_price
                        )

                        VALUES
                        (
                            ?,
                            'OUT',
                            ?,
                            ?,
                            ?
                        )

                    `;


                    const values = [

                        product.id,

                        requestedQuantity,

                        product.buying_price,

                        product.selling_price

                    ];


                    db.query(

                        transactionSql,

                        values,

                        (err) => {

                            if (err) {

                                console.log(err);

                                return res.status(500).json({

                                    message:
                                        "Stock updated but transaction failed"

                                });

                            }


                            const profitPerItem =

                                Number(
                                    product.selling_price
                                ) -

                                Number(
                                    product.buying_price
                                );


                            const totalProfit =

                                profitPerItem *
                                requestedQuantity;


                            res.json({

                                message:
                                    "Product sold successfully",

                                product:
                                    product.products_name,

                                quantitySold:
                                    requestedQuantity,

                                currentStock:
                                    newQuantity,

                                profit:
                                    totalProfit

                            });

                        }

                    );

                }

            );

        }
    );

});


// =====================================================
// STOCK HISTORY
// USER + ADMIN
// =====================================================

app.get("/stock/history", (req, res) => {

    const sql = `

        SELECT

            stock_transactions.id,

            products.products_name,

            products.barcode,

            stock_transactions.transaction_type,

            stock_transactions.quantity,

            stock_transactions.buying_price,

            stock_transactions.selling_price,

            stock_transactions.transaction_date

        FROM stock_transactions

        INNER JOIN products

        ON stock_transactions.product_id =
           products.id

        ORDER BY
            stock_transactions.transaction_date DESC

    `;


    db.query(
        sql,
        (err, results) => {

            if (err) {

                console.log(err);

                return res.status(500).json({

                    message:
                        "Failed to fetch stock history"

                });

            }


            res.json(results);

        }
    );

});


// =====================================================
// DASHBOARD
// USER + ADMIN
// =====================================================

app.get("/dashboard", (req, res) => {


    // -------------------------------------------------
    // PRODUCTS SUMMARY
    // -------------------------------------------------

    const summarySql = `

        SELECT

            COUNT(*) AS total_products,

            COALESCE(
                SUM(quantity),
                0
            ) AS total_stock,

            COALESCE(
                SUM(
                    quantity * buying_price
                ),
                0
            ) AS stock_value,

            COALESCE(
                SUM(
                    quantity * selling_price
                ),
                0
            ) AS potential_sales,

            COALESCE(
                SUM(
                    quantity *
                    (
                        selling_price -
                        buying_price
                    )
                ),
                0
            ) AS potential_profit

        FROM products

    `;


    // -------------------------------------------------
    // STOCK TRANSACTIONS SUMMARY
    // -------------------------------------------------

    const transactionsSql = `

        SELECT

            COALESCE(

                SUM(

                    CASE

                        WHEN transaction_type = 'IN'

                        THEN quantity

                        ELSE 0

                    END

                ),

                0

            ) AS total_stock_in,


            COALESCE(

                SUM(

                    CASE

                        WHEN transaction_type = 'OUT'

                        THEN quantity

                        ELSE 0

                    END

                ),

                0

            ) AS total_stock_out,


            COALESCE(

                SUM(

                    CASE

                        WHEN transaction_type = 'OUT'

                        THEN

                            quantity *
                            (
                                selling_price -
                                buying_price
                            )

                        ELSE 0

                    END

                ),

                0

            ) AS total_profit

        FROM stock_transactions

    `;


    // -------------------------------------------------
    // RECENT TRANSACTIONS
    // -------------------------------------------------

    const recentTransactionsSql = `

        SELECT

            stock_transactions.id,

            products.products_name,

            products.barcode,

            stock_transactions.transaction_type,

            stock_transactions.quantity,

            stock_transactions.buying_price,

            stock_transactions.selling_price,

            stock_transactions.transaction_date

        FROM stock_transactions

        INNER JOIN products

        ON stock_transactions.product_id =
           products.id

        ORDER BY
            stock_transactions.transaction_date DESC

        LIMIT 10

    `;


    // -------------------------------------------------
    // EXECUTE SUMMARY
    // -------------------------------------------------

    db.query(

        summarySql,

        (err, summaryResults) => {


            if (err) {

                console.log(err);

                return res.status(500).json({

                    message:
                        "Failed to load dashboard summary"

                });

            }


            // -------------------------------------------------
            // EXECUTE TRANSACTION SUMMARY
            // -------------------------------------------------

            db.query(

                transactionsSql,

                (err, transactionResults) => {


                    if (err) {

                        console.log(err);

                        return res.status(500).json({

                            message:
                                "Failed to load dashboard transactions"

                        });

                    }


                    // -------------------------------------------------
                    // EXECUTE RECENT TRANSACTIONS
                    // -------------------------------------------------

                    db.query(

                        recentTransactionsSql,

                        (err, recentResults) => {


                            if (err) {

                                console.log(err);

                                return res.status(500).json({

                                    message:
                                        "Failed to load recent transactions"

                                });

                            }


                            const summary =
                                summaryResults[0];


                            const transactions =
                                transactionResults[0];


                            // -------------------------------------------------
                            // SEND DASHBOARD DATA
                            // -------------------------------------------------

                            res.json({

                                total_products:

                                    Number(
                                        summary.total_products
                                    ),


                                total_stock:

                                    Number(
                                        summary.total_stock
                                    ),


                                stock_value:

                                    Number(
                                        summary.stock_value
                                    ),


                                potential_sales:

                                    Number(
                                        summary.potential_sales
                                    ),


                                potential_profit:

                                    Number(
                                        summary.potential_profit
                                    ),


                                total_stock_in:

                                    Number(
                                        transactions.total_stock_in
                                    ),


                                total_stock_out:

                                    Number(
                                        transactions.total_stock_out
                                    ),


                                total_profit:

                                    Number(
                                        transactions.total_profit
                                    ),


                                recent_transactions:

                                    recentResults

                            });

                        }

                    );

                }

            );

        }

    );

});


// =====================================================
// START SERVER
// =====================================================

app.listen(

    PORT,

    () => {

        console.log(
            `Server running on port ${PORT}`
        );

    }

);