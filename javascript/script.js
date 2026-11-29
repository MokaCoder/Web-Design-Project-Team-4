// Books page
document.addEventListener("DOMContentLoaded", function () {

    // Finds the book cards and controls
    var bookCards = document.querySelectorAll(".bookCard");

    if (bookCards.length === 0) {
        return;
    }

    var bookList = document.getElementById("bookList");
    var searchInput = document.getElementById("searchInput");
    var headerSearch = document.querySelector(".headerSearch");
    var searchToggle = document.getElementById("searchToggle");
    var headerSearchBox = document.getElementById("headerSearchBox");
    var genreFilter = document.getElementById("genreFilter");
    var priceFilter = document.getElementById("priceFilter");
    var sortFilter = document.getElementById("sortFilter");
    var favouriteFilter = document.getElementById("favouriteFilter");
    var message = document.getElementById("shopMessage");
    var favouritesOnly = false;

    // Loads saved favourites and cart items
    var favourites = readSavedList("fourBooksFavourites").filter(function (id) {
        return typeof id === "string";
    });

    var cart = readSavedList("fourBooksCart").filter(function (item) {
        return item &&
            typeof item.id === "string" &&
            typeof item.title === "string" &&
            Number.isFinite(item.price) && item.price >= 0 &&
            Number.isInteger(item.quantity) && item.quantity > 0;
    });

    // Reads a saved list from the browser
    function readSavedList(name) {
        try {
            var list = JSON.parse(localStorage.getItem(name) || "[]");
            return Array.isArray(list) ? list : [];
        } catch (error) {
            return [];
        }
    }

    // Saves a list for the next visit
    function saveList(name, list) {
        try {
            localStorage.setItem(name, JSON.stringify(list));
            return true;
        } catch (error) {
            return false;
        }
    }

    // Shows feedback after saving a favourite or adding to the cart
    function showMessage(text, saved) {
        message.textContent = text;

        if (!saved) {
            message.textContent +=
                " This works for this visit, but your browser could not save it for next time.";
        }
    }

    // Filters books by search, genre, price and favourites
    function filterBooks() {
        var searchText = searchInput.value.toLowerCase().trim();
        var genre = genreFilter.value;
        var priceRange = priceFilter.value;
        var visibleBooks = 0;

        bookCards.forEach(function (card) {
            var title = card.getAttribute("data-title");
            var author = card.getAttribute("data-author");
            var bookGenre = card.getAttribute("data-genre");
            var price = Number(card.getAttribute("data-price"));
            var id = card.getAttribute("data-id");

            var bookText = (title + " " + author + " " + bookGenre).toLowerCase();

            var matchesSearch = bookText.includes(searchText);
            var matchesGenre = genre === "all" || genre === bookGenre;
            var matchesFavourite = !favouritesOnly || favourites.includes(id);

            var matchesPrice = priceRange === "all" ||
                (priceRange === "under12" && price < 12) ||
                (priceRange === "12to15" && price >= 12 && price <= 15) ||
                (priceRange === "over15" && price > 15);

            card.hidden = !(matchesSearch && matchesGenre && matchesPrice && matchesFavourite);

            if (!card.hidden) {
                visibleBooks++;
            }
        });

        document.getElementById("bookCount").textContent =
            "Showing " + visibleBooks + " of " + bookCards.length + " books";

        document.getElementById("noBooks").hidden = visibleBooks > 0;
    }

    // Sorts the books by title or price
    function sortBooks() {
        var sortedCards = Array.from(bookCards);

        sortedCards.sort(function (first, second) {
            var firstTitle = first.getAttribute("data-title");
            var secondTitle = second.getAttribute("data-title");

            if (sortFilter.value === "priceLow") {
                return Number(first.getAttribute("data-price")) -
                    Number(second.getAttribute("data-price"));
            }

            if (sortFilter.value === "priceHigh") {
                return Number(second.getAttribute("data-price")) -
                    Number(first.getAttribute("data-price"));
            }

            if (sortFilter.value === "titleZA") {
                return secondTitle.localeCompare(firstTitle, "en");
            }

            return firstTitle.localeCompare(secondTitle, "en");
        });

        sortedCards.forEach(function (card) {
            bookList.appendChild(card);
        });
    }

    // Updates the favourite buttons
    function updateFavouriteButtons() {
        bookCards.forEach(function (card) {
            var button = card.querySelector(".favouriteButton");
            var saved = favourites.includes(card.getAttribute("data-id"));
            var title = card.getAttribute("data-title");

            button.textContent = saved ? "Saved favourite" : "Save favourite";
            button.setAttribute("aria-pressed", String(saved));

            button.setAttribute(
                "aria-label",
                (saved ? "Remove favourite: " : "Save favourite: ") + title
            );
        });
    }

    // Counts all copies in the cart
    function updateCartCount() {
        var total = 0;

        cart.forEach(function (item) {
            total += item.quantity;
        });

        document.getElementById("cartCount").textContent = total;
    }

    // Adds actions to each book card
    bookCards.forEach(function (card) {
        var title = card.getAttribute("data-title");
        var cartButton = card.querySelector(".cartButton");

        cartButton.setAttribute("aria-label", "Add " + title + " to cart");

        card.querySelector(".favouriteButton").addEventListener("click", function () {
            var id = card.getAttribute("data-id");

            if (favourites.includes(id)) {
                favourites = favourites.filter(function (savedId) {
                    return savedId !== id;
                });
            } else {
                favourites.push(id);
            }

            var saved = saveList("fourBooksFavourites", favourites);

            updateFavouriteButtons();
            filterBooks();
            showMessage("Your favourites have been updated.", saved);

            if (card.hidden) {
                favouriteFilter.focus();
            }
        });

        cartButton.addEventListener("click", function () {
            var id = card.getAttribute("data-id");
            var price = Number(card.getAttribute("data-price"));
            var image = card.querySelector(".bookImage").getAttribute("src");

            var existingBook = cart.find(function (item) {
                return item.id === id;
            });

            if (existingBook) {
                existingBook.quantity++;
                existingBook.title = title;
                existingBook.price = price;
                existingBook.image = image;
            } else {
                cart.push({
                    id: id,
                    title: title,
                    price: price,
                    image: image,
                    quantity: 1
                });
            }

            var saved = saveList("fourBooksCart", cart);

            updateCartCount();
            showMessage(title + " added to your cart.", saved);
        });
    });

    // Closes the search box
    function closeSearch() {
        headerSearchBox.hidden = true;
        searchToggle.setAttribute("aria-expanded", "false");
        searchToggle.setAttribute("aria-label", "Open book search");
    }

    // Opens or closes the search from the top-right icon
    searchToggle.addEventListener("click", function () {
        var opening = headerSearchBox.hidden;

        headerSearchBox.hidden = !opening;
        searchToggle.setAttribute("aria-expanded", String(opening));

        searchToggle.setAttribute(
            "aria-label",
            opening ? "Close book search" : "Open book search"
        );

        if (opening) {
            searchInput.focus();
        } else {
            searchToggle.focus();
        }
    });

    // Closes the search when clicking outside it
    document.addEventListener("click", function (event) {
        if (!headerSearch.contains(event.target)) {
            closeSearch();
        }
    });

    // Closes the search when pressing Escape
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !headerSearchBox.hidden) {
            event.preventDefault();
            closeSearch();
            searchToggle.focus();
        }
    });

    // Closes the search when tabbing away from it
    headerSearch.addEventListener("focusout", function (event) {
        if (!headerSearch.contains(event.relatedTarget)) {
            closeSearch();
        }
    });

    // Checks when the search or filters change
    searchInput.addEventListener("input", filterBooks);
    genreFilter.addEventListener("change", filterBooks);
    priceFilter.addEventListener("change", filterBooks);
    sortFilter.addEventListener("change", sortBooks);

    favouriteFilter.addEventListener("click", function () {
        favouritesOnly = !favouritesOnly;

        favouriteFilter.setAttribute("aria-pressed", String(favouritesOnly));

        favouriteFilter.textContent =
            favouritesOnly ? "Show all books" : "Show favourites";

        filterBooks();
    });

    // Resets the controls without deleting saved favourites or the cart
    document.getElementById("resetFilters").addEventListener("click", function () {
        searchInput.value = "";
        genreFilter.value = "all";
        priceFilter.value = "all";
        sortFilter.value = "titleAZ";

        favouritesOnly = false;
        favouriteFilter.textContent = "Show favourites";
        favouriteFilter.setAttribute("aria-pressed", "false");

        message.textContent = "";

        sortBooks();
        filterBooks();
    });

    // Sets up the page when it opens
    updateFavouriteButtons();
    updateCartCount();
    sortBooks();
    filterBooks();
});