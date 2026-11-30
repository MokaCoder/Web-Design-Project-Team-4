// Fintan MacKay - Books and Cart JavaScript

// Finds the website folder from this shared JavaScript file
var fourBooksRoot = new URL("../", document.currentScript.src).href;

// Runs the code after the page has loaded
document.addEventListener("DOMContentLoaded", function () {

    // Gets the page controls and saved selections
    var bookCards = document.querySelectorAll(".bookCard");
    var cartItems = document.getElementById("cartItems");
    var searchInput = document.getElementById("searchInput");
    var searchToggle = document.getElementById("searchToggle");
    var searchBox = document.getElementById("headerSearchBox");
    var headerSearch = document.querySelector(".headerSearch");
    var message = document.getElementById("shopMessage") || document.getElementById("cartMessage");
    var useLinks = window.location.protocol === "file:";
    var storageKey = "fourBooksShop:" + fourBooksRoot;
    var updated = 0;
    var favourites = readList("fourBooksFavourites");
    var cart = cleanCart(readList("fourBooksCart"));
    var promoApplied = readList("fourBooksPromo").includes("BOOK10");
    var orderTotal = 0;

    loadShop();

    // Highlights the current page in the navigations
    var currentPage = window.location.pathname.replace(/\/index\.html$/, "/");

    document.querySelectorAll(".mainNav a[href]").forEach(function (link) {
        var url = new URL(link.getAttribute("href"), window.location.href);
        var linkPage = url.pathname.replace(/\/index\.html$/, "/");

        if (url.origin === window.location.origin && linkPage === currentPage) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    // Reads a list saved in the browser
    function readList(name) {
        try {
            var list = JSON.parse(localStorage.getItem(name) || "[]");
            return Array.isArray(list) ? list : [];
        } catch (error) {
            return [];
        }
    }

    // Loads books with a price and a valid quantity
    function cleanCart(list) {
        return list.filter(function (book) {
            return book && typeof book.title === "string" &&
                Number.isFinite(book.price) && book.price >= 0 &&
                Number.isInteger(book.quantity) && book.quantity > 0;
        });
    }

    // Loads the newest saved cart or the cart carried by a page link
    function loadShop() {
        var saved = {};

        try {
            saved = JSON.parse(localStorage.getItem(storageKey)) || {};
        } catch (error) {
            useLinks = true;
        }

        if (saved.site !== fourBooksRoot) {
            saved = {};
        }

        try {
            var parameters = new URLSearchParams(window.location.search);
            var incoming = JSON.parse(parameters.get("fourBooks") || "null");

            if (incoming && incoming.site === fourBooksRoot &&
                Number(incoming.updated) >= Number(saved.updated || 0)) {
                saved = incoming;
            }
        } catch (error) {
            // Keeps the saved cart if the address contains invalid data
        }

        if (Array.isArray(saved.cart)) {
            cart = cleanCart(saved.cart);
        }

        if (Array.isArray(saved.favourites)) {
            favourites = saved.favourites.filter(function (id) {
                return typeof id === "string";
            });
        }

        if (typeof saved.promo === "boolean") {
            promoApplied = saved.promo;
        }

        updated = Number(saved.updated) || 0;
    }

    // Saves the selections and updates links for downloaded pages
    function saveShop(changed) {
        if (changed !== false) {
            updated = Math.max(Date.now(), updated + 1);
        }

        var shop = {
            site: fourBooksRoot,
            updated: updated,
            cart: cart,
            favourites: favourites,
            promo: promoApplied
        };

        try {
            localStorage.setItem(storageKey, JSON.stringify(shop));
            localStorage.setItem("fourBooksCart", JSON.stringify(cart));
            localStorage.setItem("fourBooksFavourites", JSON.stringify(favourites));
            localStorage.setItem("fourBooksPromo", JSON.stringify(promoApplied ? ["BOOK10"] : []));
        } catch (error) {
            useLinks = true;
        }

        updatePageLinks(shop);
        return shop;
    }

    // Carries the cart through internal links without naming individual pages
    function updatePageLinks(shop) {
        if (!useLinks) {
            return;
        }

        var data = JSON.stringify(shop);
        var current = new URL(window.location.href);
        current.searchParams.set("fourBooks", data);

        try {
            window.history.replaceState(null, "", current.href);
        } catch (error) {
            // The navigation links below still carry the cart
        }

        document.querySelectorAll("a[href]").forEach(function (link) {
            var address = link.getAttribute("href");

            if (!address || address.charAt(0) === "#" || link.hasAttribute("download")) {
                return;
            }

            var url = new URL(address, window.location.href);
            var page = url.pathname.toLowerCase();

            if (url.href.startsWith(fourBooksRoot) &&
                (page.endsWith(".html") || page.endsWith(".htm") || page.endsWith("/"))) {
                url.searchParams.set("fourBooks", data);
                link.href = url.href;
            }
        });
    }

    // Changes cents into a euro price
    function money(cents) {
        return "€" + (cents / 100).toFixed(2);
    }

    // Updates the number beside Cart in the menu
    function countCart() {
        var count = 0;

        cart.forEach(function (book) {
            count += book.quantity;
        });

        var counter = document.getElementById("cartCount");

        if (counter) {
            counter.textContent = count;
        }

        return count;
    }

    // Fintan MacKay - Header search for the full Books catalogue

    // Opens or closes the search box
    function showSearch(open) {
        searchBox.hidden = !open;
        searchToggle.setAttribute("aria-expanded", String(open));
        searchToggle.setAttribute("aria-label", open ? "Close book search" : "Open book search");

        if (open) {
            searchInput.focus();
        }
    }

    // Opens the Books page with the search and saved cart
    function searchBooks(event) {
        event.preventDefault();

        var shop = saveShop(false);
        var url = new URL("books/books.html", fourBooksRoot);
        var text = searchInput.value.trim();

        if (text) {
            url.searchParams.set("search", text);
        }

        if (useLinks) {
            url.searchParams.set("fourBooks", JSON.stringify(shop));
        }

        window.location.href = url.href;
    }

    if (searchToggle && searchBox && headerSearch && searchInput) {

        // Uses the same book search on every page
        searchBox.setAttribute("aria-label", "Book search");

        var searchLabel = searchBox.querySelector('label[for="searchInput"]');

        if (searchLabel) {
            searchLabel.textContent = "Search books";
        }

        searchInput.name = "search";
        searchInput.setAttribute("enterkeyhint", "search");

        // Adds a search form to the existing header
        var searchForm = searchInput.form;

        if (!searchForm) {
            searchForm = document.createElement("form");

            while (searchBox.firstChild) {
                searchForm.appendChild(searchBox.firstChild);
            }

            searchBox.appendChild(searchForm);
        }

        searchForm.action = new URL("books/books.html", fourBooksRoot).href;
        searchForm.method = "get";
        searchForm.addEventListener("submit", searchBooks);

        // Adds a button so the search also works by clicking
        if (!searchForm.querySelector('[type="submit"]')) {
            var searchButton = document.createElement("button");

            searchButton.type = "submit";
            searchButton.className = "btn btn-outline-success mt-2";
            searchButton.textContent = "Search";

            searchForm.appendChild(searchButton);
        }

        searchToggle.addEventListener("click", function () {
            var open = searchBox.hidden;

            showSearch(open);

            if (!open) {
                searchToggle.focus();
            }
        });

        document.addEventListener("click", function (event) {
            if (!headerSearch.contains(event.target)) {
                showSearch(false);
            }
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && !searchBox.hidden) {
                event.preventDefault();
                showSearch(false);
                searchToggle.focus();
            }
        });

        headerSearch.addEventListener("focusout", function (event) {
            if (!headerSearch.contains(event.relatedTarget)) {
                showSearch(false);
            }
        });
    }

    // Fintan MacKay - Books page, filters and favourites
    function setupBooks() {
        var genre = document.getElementById("genreFilter");
        var price = document.getElementById("priceFilter");
        var sort = document.getElementById("sortFilter");
        var favouriteButton = document.getElementById("favouriteFilter");
        var favouritesOnly = false;
        var search = new URLSearchParams(window.location.search).get("search");

        if (search) {
            searchInput.value = search;
            showSearch(true);
        }

        // Shows books matching the search and selected filters
        function filterBooks() {
            var text = searchInput.value.toLowerCase().trim();
            var count = 0;

            bookCards.forEach(function (card) {
                var details = (card.dataset.title + " " + card.dataset.author + " " + card.dataset.genre).toLowerCase();
                var bookPrice = Number(card.dataset.price);
                var matchSearch = details.includes(text);
                var matchGenre = genre.value === "all" || genre.value === card.dataset.genre;
                var matchFavourite = !favouritesOnly || favourites.includes(card.dataset.id);

                var matchPrice = price.value === "all" ||
                    (price.value === "under12" && bookPrice < 12) ||
                    (price.value === "12to15" && bookPrice >= 12 && bookPrice <= 15) ||
                    (price.value === "over15" && bookPrice > 15);

                card.hidden = !(matchSearch && matchGenre && matchFavourite && matchPrice);

                if (!card.hidden) {
                    count++;
                }
            });

            document.getElementById("bookCount").textContent =
                "Showing " + count + " of " + bookCards.length + " books";

            document.getElementById("noBooks").hidden = count > 0;
        }

        // Puts the books in title or price order
        function sortBooks() {
            var cards = Array.from(bookCards);

            cards.sort(function (first, second) {
                if (sort.value === "priceLow") {
                    return Number(first.dataset.price) - Number(second.dataset.price);
                }

                if (sort.value === "priceHigh") {
                    return Number(second.dataset.price) - Number(first.dataset.price);
                }

                if (sort.value === "titleZA") {
                    return second.dataset.title.localeCompare(first.dataset.title, "en");
                }

                return first.dataset.title.localeCompare(second.dataset.title, "en");
            });

            cards.forEach(function (card) {
                document.getElementById("bookList").appendChild(card);
            });
        }

        // Shows which books are saved as favourites
        function showFavourites() {
            bookCards.forEach(function (card) {
                var button = card.querySelector(".favouriteButton");
                var saved = favourites.includes(card.dataset.id);

                button.textContent = saved ? "Saved favourite" : "Save favourite";
                button.setAttribute("aria-pressed", String(saved));

                button.setAttribute(
                    "aria-label",
                    (saved ? "Remove favourite: " : "Save favourite: ") + card.dataset.title
                );
            });
        }

        bookCards.forEach(function (card) {

            // Adds author names to books saved by the earlier code
            var savedBook = cart.find(function (book) {
                return book.id === card.dataset.id;
            });

            if (savedBook) {
                savedBook.author = card.dataset.author;
                savedBook.genre = card.dataset.genre;
            }

            // Saves or removes a favourite
            card.querySelector(".favouriteButton").addEventListener("click", function () {
                var id = card.dataset.id;

                if (favourites.includes(id)) {
                    favourites.splice(favourites.indexOf(id), 1);
                } else {
                    favourites.push(id);
                }

                message.textContent = "Your favourites have been updated.";

                saveShop();
                showFavourites();
                filterBooks();

                if (card.hidden) {
                    favouriteButton.focus();
                }
            });

            // Adds a book to the cart
            var addButton = card.querySelector(".cartButton");

            addButton.setAttribute("aria-label", "Add " + card.dataset.title + " to cart");

            addButton.addEventListener("click", function () {
                var book = cart.find(function (item) {
                    return item.id === card.dataset.id;
                });

                if (book) {
                    book.quantity++;
                    book.title = card.dataset.title;
                    book.author = card.dataset.author;
                    book.genre = card.dataset.genre;
                    book.price = Number(card.dataset.price);
                    book.image = card.querySelector("img").src;
                } else {
                    cart.push({
                        id: card.dataset.id,
                        title: card.dataset.title,
                        author: card.dataset.author,
                        genre: card.dataset.genre,
                        price: Number(card.dataset.price),
                        image: card.querySelector("img").src,
                        quantity: 1
                    });
                }

                message.textContent = card.dataset.title + " added to your cart.";

                saveShop();
                countCart();
            });
        });

        searchInput.addEventListener("input", filterBooks);
        genre.addEventListener("change", filterBooks);
        price.addEventListener("change", filterBooks);
        sort.addEventListener("change", sortBooks);

        favouriteButton.addEventListener("click", function () {
            favouritesOnly = !favouritesOnly;
            favouriteButton.textContent = favouritesOnly ? "Show all books" : "Show favourites";
            favouriteButton.setAttribute("aria-pressed", String(favouritesOnly));
            filterBooks();
        });

        // Clears the search and filters
        document.getElementById("resetFilters").addEventListener("click", function () {
            searchInput.value = "";
            genre.value = "all";
            price.value = "all";
            sort.value = "titleAZ";
            favouritesOnly = false;

            favouriteButton.textContent = "Show favourites";
            favouriteButton.setAttribute("aria-pressed", "false");
            message.textContent = "";

            sortBooks();
            filterBooks();
        });

        showFavourites();
        sortBooks();
        filterBooks();
    }

    // Fintan MacKay - Cart, quantities and prices

    // Displays the books saved in the cart
    function showCart() {
        cartItems.textContent = "";
        document.getElementById("emptyCart").hidden = cart.length > 0;

        cart.forEach(function (book, index) {

            // Copies one book row from the HTML template
            var copy = document.getElementById("cartItemTemplate").content.cloneNode(true);

            var cover = copy.querySelector(".cartCover");
            var image = book.image || "images/Logo_4Books.svg";

            if (image.startsWith("../")) {
                image = image.slice(3);
            }

            cover.src = new URL(image, fourBooksRoot).href;
            cover.alt = book.title + " book cover";

            copy.querySelector(".cartTitle").textContent = book.title;
            copy.querySelector(".cartAuthor").textContent = book.author || "Author name";
            copy.querySelector(".cartFormat").textContent = book.format || "Paperback";

            copy.querySelector(".unitPrice").textContent =
                money(Math.round(book.price * 100)) + " each";

            copy.querySelector(".itemQuantity").textContent = book.quantity;

            copy.querySelector(".itemTotal").textContent =
                money(Math.round(book.price * 100) * book.quantity);

            var minus = copy.querySelector(".decreaseQuantity");
            var plus = copy.querySelector(".increaseQuantity");
            var remove = copy.querySelector(".removeItem");

            minus.disabled = book.quantity === 1;

            minus.setAttribute("aria-label", "Remove one copy of " + book.title);
            plus.setAttribute("aria-label", "Add one copy of " + book.title);
            remove.setAttribute("aria-label", "Remove " + book.title + " from cart");

            copy.querySelector(".quantityControls").setAttribute(
                "aria-label",
                "Quantity for " + book.title
            );

            minus.addEventListener("click", function () {
                changeQuantity(index, -1);
            });

            plus.addEventListener("click", function () {
                changeQuantity(index, 1);
            });

            remove.addEventListener("click", function () {
                removeBook(index);
            });

            cartItems.appendChild(copy);
        });

        updateTotal();
    }

    // Changes the quantity without removing the book row
    function changeQuantity(index, amount) {
        var book = cart[index];

        if (book.quantity + amount < 1) {
            return;
        }

        book.quantity += amount;

        var row = cartItems.children[index];

        row.querySelector(".itemQuantity").textContent = book.quantity;

        row.querySelector(".itemTotal").textContent =
            money(Math.round(book.price * 100) * book.quantity);

        row.querySelector(".decreaseQuantity").disabled = book.quantity === 1;

        if (amount < 0 && book.quantity === 1) {
            row.querySelector(".increaseQuantity").focus();
        }

        message.textContent = "Cart updated.";

        saveShop();
        updateTotal();
    }

    // Removes a book and saves the updated cart
    function removeBook(index) {
        cart.splice(index, 1);
        message.textContent = "Book removed from your cart.";

        saveShop();
        showCart();

        var row = cartItems.querySelector(".cartItem:not([hidden])");

        if (row) {
            row.querySelector(".removeItem").focus();
        } else if (cart.length > 0) {
            searchToggle.focus();
        } else {
            document.getElementById("browseBooks").focus();
        }
    }

    // Calculates prices in cents, then displays them as euro
    function updateTotal() {
        var subtotal = 0;

        cart.forEach(function (book) {
            subtotal += Math.round(book.price * 100) * book.quantity;
        });

        var shipping = subtotal === 0 || subtotal >= 4000 ? 0 : 399;
        var discount = promoApplied ? Math.round(subtotal * 0.10) : 0;

        orderTotal = subtotal + shipping - discount;

        var count = countCart();

        document.getElementById("cartItemCount").textContent =
            count + (count === 1 ? " item" : " items");

        document.getElementById("subtotal").textContent = money(subtotal);
        document.getElementById("shipping").textContent = money(shipping);

        document.getElementById("discount").textContent =
            (discount > 0 ? "−" : "") + money(discount);

        document.getElementById("total").textContent = money(orderTotal);

        document.getElementById("checkoutButton").disabled = cart.length === 0;
        document.getElementById("promoCode").disabled = cart.length === 0;
        document.getElementById("applyPromo").disabled = cart.length === 0;
        document.getElementById("checkoutMessage").textContent = "";
    }

    if (bookCards.length > 0 && document.getElementById("genreFilter")) {
        setupBooks();
    }

    // Fintan MacKay - Promo code and demo checkout
    if (cartItems) {
        var promoCode = document.getElementById("promoCode");
        var promoMessage = document.getElementById("promoMessage");

        if (promoApplied) {
            promoCode.value = "BOOK10";
            promoMessage.textContent = "10% discount applied";
        }

        document.getElementById("deliveryNote").textContent =
            "Delivery €3.99 · Free from €40 before discounts.";

        // BOOK10 is the only valid promo code
        document.getElementById("promoForm").addEventListener("submit", function (event) {
            event.preventDefault();

            if (promoCode.value === "BOOK10") {
                promoApplied = true;
                promoMessage.textContent = "10% discount applied";
            } else {
                promoApplied = false;
                promoMessage.textContent = "invalid entry";
            }

            saveShop();
            updateTotal();
        });

        // Shows a demo message instead of taking payment
        document.getElementById("checkoutButton").addEventListener("click", function () {
            document.getElementById("checkoutMessage").textContent =
                "Demo total: " + money(orderTotal) +
                ". No order or payment has been processed.";
        });

        showCart();
    }

    countCart();
    saveShop(false);

    // Also handles links added to the page after it has loaded
    document.addEventListener("click", function (event) {
        if (useLinks && event.target.closest("a[href]")) {
            saveShop(false);
        }
    }, true);

    // Refreshes the saved cart when the browser restores this page
    window.addEventListener("pageshow", function (event) {
        if (event.persisted) {
            loadShop();
            countCart();

            if (cartItems) {
                showCart();
            }

            saveShop(false);
        }
    });

});