// Library of Babel - Interactive Interface
// Based on Jorge Luis Borges' "The Library of Babel" (1941)

/**
 * Compute a deterministic Babel code for any text using SHA-256 hash
 * Returns a location object with hex, wall, shelf, volume, page, index
 */
async function computeBabelCode(text) {
    try {
        // Use SubtleCrypto for SHA-256 hashing
        const encoder = new TextEncoder();
        const data = encoder.encode(text);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        
        // Convert hash to numbers for each component
        const hex = parseInt(hashHex.substring(0, 4), 16) % 10000;
        const wall = parseInt(hashHex.substring(4, 6), 16) % 4;
        const shelf = parseInt(hashHex.substring(6, 8), 16) % 5;
        const volume = parseInt(hashHex.substring(8, 10), 16) % 32;
        const page = parseInt(hashHex.substring(10, 13), 16) % 410;
        const index = parseInt(hashHex.substring(13, 17), 16) % 3200;

        return {
            seed: hashHex.substring(0, 8),
            hex: String(hex).padStart(4, '0'),
            wall: String(wall),
            shelf: String(shelf),
            volume: String(volume).padStart(2, '0'),
            page: String(page).padStart(3, '0'),
            index: String(index).padStart(4, '0'),
            hash: hashHex
        };
    } catch (error) {
        console.error('Error computing Babel code:', error);
        // Fallback to simple hash if crypto is unavailable
        return computeBabelCodeFallback(text);
    }
}

/**
 * Fallback Babel code computation using FNV-1a hash
 */
function computeBabelCodeFallback(text) {
    // FNV-1a hash
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i);
        hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
        hash = hash >>> 0; // Keep as 32-bit unsigned
    }

    const hex = (Math.abs(hash) >>> 0) % 10000;
    const wall = ((Math.abs(hash) >>> 8) % 4);
    const shelf = ((Math.abs(hash) >>> 16) % 5);
    const volume = ((Math.abs(hash) >>> 24) % 32);
    const page = (Math.abs(hash ^ (hash >>> 16)) % 410);
    const index = (Math.abs(hash ^ (hash >>> 8)) % 3200);

    return {
        seed: Math.abs(hash).toString(16).substring(0, 8),
        hex: String(hex).padStart(4, '0'),
        wall: String(wall),
        shelf: String(shelf),
        volume: String(volume).padStart(2, '0'),
        page: String(page).padStart(3, '0'),
        index: String(index).padStart(4, '0'),
        hash: Math.abs(hash).toString(16)
    };
}

/**
 * Format Babel code for display
 */
function formatBabelCode(codeObj) {
    return `HEX-${codeObj.hex} | WALL-${codeObj.wall} | SHELF-${codeObj.shelf} | VOL-${codeObj.volume} | PAGE-${codeObj.page} | IDX-${codeObj.index} | SEED-${codeObj.seed}`;
}

class LibraryOfBabel {
    constructor() {
        this.currentBook = null;
        this.featuredBabelCode = null;
        this.alphabet = 'abcdefghijklmnopqrstuvwxyz .,';
        this.searchTerm = null;
        this.targetLocation = null;
        this.selectedCoordinates = {
            hex: null,
            wall: null,
            shelf: null,
            volume: null,
            page: null
        };
        this.currentNavigationLevel = 'hexagon';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.displayWelcomeBook();
        this.initializeFeaturedSection();
    }

    /**
     * Initialize the featured transcript section
     */
    async initializeFeaturedSection() {
        const transcriptText = this.getFeaturedTranscript();
        this.featuredBabelCode = await computeBabelCode(transcriptText);
        
        // Store the essay's location coordinates for later comparison
        this.essayLocation = {
            hex: parseInt(this.featuredBabelCode.hex),
            wall: parseInt(this.featuredBabelCode.wall),
            shelf: parseInt(this.featuredBabelCode.shelf),
            volume: parseInt(this.featuredBabelCode.volume),
            page: parseInt(this.featuredBabelCode.page)
        };
        
        const babelCodeDisplay = document.getElementById('babelCodeDisplay');
        if (babelCodeDisplay) {
            babelCodeDisplay.textContent = formatBabelCode(this.featuredBabelCode);
        }
    }

    /**
     * Copy Babel code to clipboard
     */
    copyBabelCode() {
        if (!this.featuredBabelCode) return;
        
        const codeText = formatBabelCode(this.featuredBabelCode);
        navigator.clipboard.writeText(codeText).then(() => {
            const btn = document.getElementById('copyBabelCodeBtn');
            if (btn) {
                const originalText = btn.textContent;
                btn.textContent = '✓ Copied!';
                setTimeout(() => {
                    btn.textContent = originalText;
                }, 2000);
            }
        }).catch(err => {
            console.error('Failed to copy:', err);
            alert('Failed to copy to clipboard');
        });
    }

    /**
     * Open the essay's location in the library
     */
    openBabelPage() {
        if (!this.featuredBabelCode) return;
        
        const location = this.featuredBabelCode;
        alert(
            `This essay's location in the Library:\n\n` +
            `Hexagon: ${location.hex}\n` +
            `Wall: ${location.wall}\n` +
            `Shelf: ${location.shelf}\n` +
            `Volume: ${location.volume}\n` +
            `Page: ${location.page}\n` +
            `Index: ${location.index}\n\n` +
            `Every possible text already exists in the infinite Library of Babel.`
        );
    }

    /**
     * Get the featured essay transcript
     */
    getFeaturedTranscript() {
        return `I think this unit should revolve around The Library of Babel.

The Library of Babel is not a physical place—it's a concept conceived by the writer Jorge Luis Borges in his short story first published in 1941 as part of Ficciones. Borges imagines an infinite, hexagonal library containing every possible book: every combination of letters, every sentence, every paragraph that could ever exist. While the fictional library is eternal, the story itself emerged from Borges' imagination in the early 1940s.

What fascinates me about the Library of Babel is how it feels when you interact with the idea. Sometimes it feels almost magical—like you're touching something mythical. Other times, it feels completely absurd, almost meaningless. And I think that tension is the point.

At its core, the Library of Babel is essentially an algorithm—possibly one of the earliest conceptual algorithms humans ever imagined. Today, when people hear the word algorithm, they usually think of social media feeds or recommendation systems. But algorithms exist everywhere: sorting algorithms, search algorithms, pattern systems. The Library of Babel represents an extreme version of this—an algorithm that generates everything.

Every possible book already exists in this library: every script, every paragraph, every sentence, every word—before it is written and after it is written. This raises a fascinating question about creativity. When Shakespeare wrote his plays, was he truly creating something new, or was he discovering something that already existed in the infinite space of possibility?

It reframes what creation means. Are artists inventors, or are they explorers?

This idea reminds me—loosely—of how the Americas existed long before Europeans arrived, yet history often frames that moment as "discovery." Something already existed, but it wasn't acknowledged in the same way until someone named it, recorded it, and brought it into a dominant narrative. Shakespeare, in this sense, becomes less like a creator and more like a discoverer—someone who surfaced something that was already there.

The Library of Babel isn't biblical, but it's often confused with the Tower of Babel, which is from the Bible. In the biblical story, humanity once spoke a single language and attempted to build a tower to reach the heavens. God responded by scattering humanity and confusing their languages, fracturing shared understanding. Borges' Library of Babel can be seen as a modern reimagining of this idea—a universe overflowing with information, language, and meaning, yet paradoxically filled with chaos and meaninglessness.

And honestly, that feels accurate.

There is a real sense of meaninglessness in human communication, knowledge, and even existence itself. We all die. That's a given. Even if we someday discover how to radically extend life—or even achieve immortality—death still exists on a larger timescale.

The Earth will not last forever. In about five billion years, the sun will expand into a red giant and destroy the inner planets. Even if humanity spreads across the stars, every star has a lifespan. Every system ends. You can delay entropy, but you can't escape it.

Everything comes to an end.

And I think that's not a flaw—it's the point.

Life is a finite musical note. It begins, it resonates, and it ends. That ending gives the note its shape. You can create meaning while you're here—religion, art, relationships, beliefs—but eventually, the sound fades. The universe will continue expanding long after humans are gone, just as it existed for nearly all of its history before we arrived.

So does it matter?

I don't know. But I do think this unit could help students sit with that question instead of running from it. To pause, briefly, and contemplate existence—not to despair, but to understand.

What's even stranger is this: this very script, this exact sequence of words, already existed—conceptually—within the Library of Babel before it was written. That idea alone collapses time, authorship, and originality into something deeply humbling.

We all come from the same place. We are all in this together. And eventually, we all return to the same place—whatever that may be.

I think it would be valuable for students to sit with the Library of Babel for a moment and let it challenge how they think about knowledge, creativity, and meaning.

I also think about culture and language through a geological metaphor.

Culture is like rock formed deep within the Earth. It begins under immense pressure, deep in the core, then rises through the mantle and solidifies at the crust. But once it reaches the surface, it's exposed—to wind, rain, sunlight, waves. Over time, it erodes. It breaks into sediment, then sand, then dust.

That erosion is culture.

Language begins the same way. A group of early humans made sounds. Over time, one sound became associated with water, another with food. Someone preferred one sound over another. Others agreed. A word formed. That was the rock.

But once language spreads, it fractures. It's weathered by geography, accent, preference, mishearing. Words break into dialects, slang, new spellings. English becomes Jamaican Patois. "Water" becomes "wata." Someone hears it differently, writes it differently, prefers it differently—and the rock breaks again.

Those differences are the rain, the wind, the waves.

Nothing holds its original form forever. Everything must fracture, spread, and erode before it disappears. That's language. That's culture. That's existence.

So to any future students encountering this unit:

Welcome to the ocean.`;
    }

    setupEventListeners() {
        // Handle all buttons with data-scroll-to attribute
        document.querySelectorAll('[data-scroll-to]').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = button.dataset.scrollTo;
                const target = document.getElementById(targetId);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });

        // Search functionality
        const searchBtn = document.getElementById('searchBtn');
        const searchInput = document.getElementById('searchInput');
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.handleSearch());
        }
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.handleSearch();
            });
        }

        // Reset navigation button
        const resetNavBtn = document.getElementById('resetNavBtn');
        if (resetNavBtn) {
            resetNavBtn.addEventListener('click', () => this.resetNavigation());
        }

        // Share button
        const shareBtn = document.getElementById('shareBtn');
        if (shareBtn) {
            shareBtn.addEventListener('click', () => this.shareBook());
        }

        // Explore buttons
        const randomHexBtn = document.getElementById('randomHexBtn');
        const randomPageBtn = document.getElementById('randomPageBtn');
        const statsBtn = document.getElementById('statsBtn');
        if (randomHexBtn) {
            randomHexBtn.addEventListener('click', () => this.startWanderNavigation());
        }
        if (randomPageBtn) {
            randomPageBtn.addEventListener('click', () => this.startRandomNavigation());
        }
        if (statsBtn) {
            statsBtn.addEventListener('click', () => this.showStats());
        }

        // Featured essay buttons
        const copyBabelCodeBtn = document.getElementById('copyBabelCodeBtn');
        const openBabelPageBtn = document.getElementById('openBabelPageBtn');
        if (copyBabelCodeBtn) {
            copyBabelCodeBtn.addEventListener('click', () => this.copyBabelCode());
        }
        if (openBabelPageBtn) {
            openBabelPageBtn.addEventListener('click', () => this.openBabelPage());
        }

        // Search mode tabs
        document.querySelectorAll('.search-mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const mode = btn.dataset.mode;
                this.switchSearchMode(mode);
            });
        });

        // Text search
        const textSearchBtn = document.getElementById('textSearchBtn');
        const textSearchInput = document.getElementById('textSearchInput');
        if (textSearchBtn) {
            textSearchBtn.addEventListener('click', () => this.handleTextSearch());
        }
        if (textSearchInput) {
            textSearchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.handleTextSearch();
            });
        }

        // Code search
        const codeSearchBtn = document.getElementById('codeSearchBtn');
        const codeSearchInput = document.getElementById('codeSearchInput');
        if (codeSearchBtn) {
            codeSearchBtn.addEventListener('click', () => this.handleCodeSearch());
        }
        if (codeSearchInput) {
            codeSearchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.handleCodeSearch();
            });
        }

        // Coordinate search
        const coordinateSearchBtn = document.getElementById('coordinateSearchBtn');
        if (coordinateSearchBtn) {
            coordinateSearchBtn.addEventListener('click', () => this.handleCoordinateSearch());
        }
    }

    /**
     * Switch between search modes
     */
    switchSearchMode(mode) {
        // Update active tab
        document.querySelectorAll('.search-mode-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-mode="${mode}"]`).classList.add('active');

        // Update active content
        document.querySelectorAll('.search-mode-content').forEach(content => {
            content.classList.remove('active');
        });
        const modeId = mode === 'text' ? 'textSearchMode' : 
                      mode === 'code' ? 'codeSearchMode' : 
                      'coordinateSearchMode';
        document.getElementById(modeId).classList.add('active');
        
        // Scroll to search content
        setTimeout(() => {
            document.querySelector('.search-mode-tabs').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
    }

    /**
     * Handle text search in the essay
     */
    handleTextSearch() {
        const query = document.getElementById('textSearchInput').value.trim();
        
        if (!query) {
            alert('Please enter text to search for.');
            return;
        }

        // Check if input looks like a Babel code
        const parsedCode = this.parseBabelCode(query);
        
        if (parsedCode && Object.keys(parsedCode).length > 0) {
            // It's a Babel code - navigate directly to that location
            this.targetLocation = {
                hex: parsedCode.hex !== undefined ? parsedCode.hex : Math.floor(Math.random() * 10000),
                wall: parsedCode.wall !== undefined ? parsedCode.wall : Math.floor(Math.random() * 4),
                shelf: parsedCode.shelf !== undefined ? parsedCode.shelf : Math.floor(Math.random() * 5),
                volume: parsedCode.volume !== undefined ? parsedCode.volume : Math.floor(Math.random() * 32),
                page: parsedCode.page !== undefined ? parsedCode.page : Math.floor(Math.random() * 410)
            };
            
            // Set selected coordinates to target (pre-select them)
            this.selectedCoordinates = { ...this.targetLocation };
            
            // Navigate directly to the page without showing the tree
            this.searchTerm = `Babel Code: ${query}`;
            this.displaySelectedPage();
            
            // Scroll to book display
            setTimeout(() => {
                document.getElementById('book-display').scrollIntoView({ behavior: 'smooth' });
            }, 100);
            return;
        }

        // Regular text search
        const demoLocations = [
            { hex: 147, wall: 2, shelf: 3, volume: 18, page: 247 },
            { hex: 5892, wall: 1, shelf: 1, volume: 7, page: 89 },
            { hex: 3421, wall: 3, shelf: 4, volume: 22, page: 356 },
            { hex: 7834, wall: 0, shelf: 0, volume: 5, page: 12 },
            { hex: 2156, wall: 2, shelf: 2, volume: 15, page: 198 }
        ];

        const locationIndex = query.length % demoLocations.length;
        const baseLocation = demoLocations[locationIndex];

        this.searchTerm = query;
        this.targetLocation = {
            hex: baseLocation.hex,
            wall: baseLocation.wall,
            shelf: baseLocation.shelf,
            volume: baseLocation.volume,
            page: baseLocation.page
        };

        this.startNavigation();
    }

    /**
     * Parse Babel code from user input
     */
    parseBabelCode(input) {
        // Try to parse full code format: HEX-XXXX | WALL-X | SHELF-X | VOL-XX | PAGE-XXX
        const fullPattern = /HEX-(\d+).*WALL-(\d+).*SHELF-(\d+).*VOL-(\d+).*PAGE-(\d+)/i;
        const match = input.match(fullPattern);
        
        if (match) {
            return {
                hex: parseInt(match[1]),
                wall: parseInt(match[2]),
                shelf: parseInt(match[3]),
                volume: parseInt(match[4]),
                page: parseInt(match[5])
            };
        }

        // Try individual component parsing
        const components = {};
        const hexMatch = input.match(/HEX[:\-]?\s*(\d+)/i);
        const wallMatch = input.match(/WALL[:\-]?\s*(\d+)/i);
        const shelfMatch = input.match(/SHELF[:\-]?\s*(\d+)/i);
        const volMatch = input.match(/VOL(?:UME)?[:\-]?\s*(\d+)/i);
        const pageMatch = input.match(/PAGE[:\-]?\s*(\d+)/i);

        if (hexMatch) components.hex = parseInt(hexMatch[1]);
        if (wallMatch) components.wall = parseInt(wallMatch[1]);
        if (shelfMatch) components.shelf = parseInt(shelfMatch[1]);
        if (volMatch) components.volume = parseInt(volMatch[1]);
        if (pageMatch) components.page = parseInt(pageMatch[1]);

        if (Object.keys(components).length > 0) {
            return components;
        }

        return null;
    }

    /**
     * Handle Babel code search - DIRECT to page (skip tree)
     */
    handleCodeSearch() {
        const input = document.getElementById('codeSearchInput').value.trim();
        
        if (!input) {
            alert('Please enter a Babel code or coordinate.');
            return;
        }

        const parsedCode = this.parseBabelCode(input);
        
        if (!parsedCode || Object.keys(parsedCode).length === 0) {
            alert('Could not parse Babel code. Try: HEX-0147, WALL-2, SHELF-3, or HEX-0147 | WALL-2 | SHELF-3');
            return;
        }

        // Fill missing coordinates with random values
        this.targetLocation = {
            hex: parsedCode.hex !== undefined ? parsedCode.hex : Math.floor(Math.random() * 10000),
            wall: parsedCode.wall !== undefined ? parsedCode.wall : Math.floor(Math.random() * 4),
            shelf: parsedCode.shelf !== undefined ? parsedCode.shelf : Math.floor(Math.random() * 5),
            volume: parsedCode.volume !== undefined ? parsedCode.volume : Math.floor(Math.random() * 32),
            page: parsedCode.page !== undefined ? parsedCode.page : Math.floor(Math.random() * 410)
        };

        // Pre-select all coordinates and go directly to page (SKIP TREE)
        this.selectedCoordinates = { ...this.targetLocation };
        this.searchTerm = `Babel Code: ${input}`;
        this.displaySelectedPage();
        
        // Scroll to book display
        setTimeout(() => {
            document.getElementById('book-display').scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }

    /**
     * Handle coordinate-based search - DIRECT to page (skip tree)
     */
    handleCoordinateSearch() {
        const hexInput = document.getElementById('coordHex').value.trim();
        const wallInput = document.getElementById('coordWall').value.trim();
        const shelfInput = document.getElementById('coordShelf').value.trim();
        const volumeInput = document.getElementById('coordVolume').value.trim();
        const pageInput = document.getElementById('coordPage').value.trim();

        // Validate that at least one field is filled
        if (!hexInput && !wallInput && !shelfInput && !volumeInput && !pageInput) {
            alert('Please enter at least one coordinate.');
            return;
        }

        // Parse and validate inputs
        let location = {
            hex: hexInput ? parseInt(hexInput) : Math.floor(Math.random() * 10000),
            wall: wallInput ? parseInt(wallInput) : Math.floor(Math.random() * 4),
            shelf: shelfInput ? parseInt(shelfInput) : Math.floor(Math.random() * 5),
            volume: volumeInput ? parseInt(volumeInput) : Math.floor(Math.random() * 32),
            page: pageInput ? parseInt(pageInput) : Math.floor(Math.random() * 410)
        };

        // Validate ranges
        if (location.hex < 0 || location.hex > 9999 ||
            location.wall < 0 || location.wall > 3 ||
            location.shelf < 0 || location.shelf > 4 ||
            location.volume < 0 || location.volume > 31 ||
            location.page < 0 || location.page > 409) {
            alert('Please enter valid coordinates within the specified ranges.');
            return;
        }

        this.targetLocation = location;
        this.selectedCoordinates = { ...location };
        this.searchTerm = `Coordinates: Hex-${String(location.hex).padStart(4, '0')} | Wall-${location.wall} | Shelf-${location.shelf} | Vol-${String(location.volume).padStart(2, '0')} | Page-${String(location.page).padStart(3, '0')}`;
        
        // Go directly to page (SKIP TREE)
        this.displaySelectedPage();
        
        // Scroll to book display
        setTimeout(() => {
            document.getElementById('book-display').scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }

    /**
     * Start hierarchical navigation for search results
     */
    handleSearch() {
        const query = document.getElementById('searchInput').value.trim();
        
        if (!query) {
            alert('Please enter text to search for.');
            return;
        }

        // Create a base location from the search query
        const demoLocations = [
            { hex: 147, wall: 2, shelf: 3, volume: 18, page: 247 },
            { hex: 5892, wall: 1, shelf: 1, volume: 7, page: 89 },
            { hex: 3421, wall: 3, shelf: 4, volume: 22, page: 356 },
            { hex: 7834, wall: 0, shelf: 0, volume: 5, page: 12 },
            { hex: 2156, wall: 2, shelf: 2, volume: 15, page: 198 }
        ];

        const locationIndex = query.length % demoLocations.length;
        const baseLocation = demoLocations[locationIndex];

        // Store search term and start navigation
        this.searchTerm = query;
        this.targetLocation = {
            hex: baseLocation.hex,
            wall: baseLocation.wall,
            shelf: baseLocation.shelf,
            volume: baseLocation.volume,
            page: baseLocation.page
        };

        this.startNavigation();
    }

    /**
     * Start hierarchical navigation for wandering
     */
    startWanderNavigation() {
        this.searchTerm = null;
        this.targetLocation = {
            hex: Math.floor(Math.random() * 10000),
            wall: Math.floor(Math.random() * 4),
            shelf: Math.floor(Math.random() * 5),
            volume: Math.floor(Math.random() * 32),
            page: Math.floor(Math.random() * 410)
        };

        this.startNavigation();
    }

    /**
     * Start hierarchical navigation for random page
     */
    startRandomNavigation() {
        this.searchTerm = null;
        this.targetLocation = {
            hex: Math.floor(Math.random() * 10000),
            wall: Math.floor(Math.random() * 4),
            shelf: Math.floor(Math.random() * 5),
            volume: Math.floor(Math.random() * 32),
            page: Math.floor(Math.random() * 410)
        };

        this.startNavigation();
    }

    /**
     * Initialize hierarchical navigation UI
     */
    startNavigation() {
        // Show the navigation tree, hide the book card
        const navigationTree = document.getElementById('navigationTree');
        const bookCard = document.getElementById('bookCard');
        
        navigationTree.style.display = 'block';
        if (bookCard) bookCard.style.display = 'none';

        // Show the book-display section
        const bookDisplay = document.getElementById('book-display');
        bookDisplay.style.display = 'block';

        // Reset navigation state
        this.currentNavigationLevel = 'hexagon';
        this.selectedCoordinates = {
            hex: null,
            wall: null,
            shelf: null,
            volume: null,
            page: null
        };

        // Build hexagon level
        this.renderHexagonLevel();

        // Scroll to navigation
        setTimeout(() => {
            bookDisplay.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }

    /**
     * Render hexagon selection level
     */
    renderHexagonLevel() {
        const hexagonContainer = document.getElementById('hexagonContainer');
        hexagonContainer.innerHTML = '';

        // Show 10 hexagon options centered around the target
        const targetHex = this.targetLocation.hex;
        const options = [];
        
        for (let i = -4; i <= 5; i++) {
            let hexNum = targetHex + i;
            if (hexNum < 0) hexNum += 10000;
            if (hexNum >= 10000) hexNum -= 10000;
            options.push(hexNum);
        }

        options.forEach(hexNum => {
            const btn = document.createElement('button');
            btn.className = 'nav-option';
            btn.innerHTML = `<span class="option-label">HEX</span><span class="option-value">${String(hexNum).padStart(4, '0')}</span>`;
            
            if (hexNum === targetHex) {
                btn.classList.add('selected');
                this.selectedCoordinates.hex = hexNum;
            }

            btn.addEventListener('click', () => {
                document.querySelectorAll('#hexagonContainer .nav-option').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                this.selectedCoordinates.hex = hexNum;
                this.updateBreadcrumb();
                this.renderWallLevel();
                this.showNextLevel('wall');
            });

            hexagonContainer.appendChild(btn);
        });
    }

    /**
     * Render wall selection level
     */
    renderWallLevel() {
        const wallContainer = document.getElementById('wallContainer');
        wallContainer.innerHTML = '';

        // Show all 4 walls
        for (let wall = 0; wall < 4; wall++) {
            const btn = document.createElement('button');
            btn.className = 'nav-option';
            btn.innerHTML = `<span class="option-label">WALL</span><span class="option-value">${wall}</span>`;
            
            if (wall === this.targetLocation.wall) {
                btn.classList.add('selected');
                this.selectedCoordinates.wall = wall;
            }

            btn.addEventListener('click', () => {
                document.querySelectorAll('#wallContainer .nav-option').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                this.selectedCoordinates.wall = wall;
                this.updateBreadcrumb();
                this.renderShelfLevel();
                this.showNextLevel('shelf');
            });

            wallContainer.appendChild(btn);
        }
    }

    /**
     * Render shelf selection level
     */
    renderShelfLevel() {
        const shelfContainer = document.getElementById('shelfContainer');
        shelfContainer.innerHTML = '';

        // Show all 5 shelves
        for (let shelf = 0; shelf < 5; shelf++) {
            const btn = document.createElement('button');
            btn.className = 'nav-option';
            btn.innerHTML = `<span class="option-label">SHELF</span><span class="option-value">${shelf}</span>`;
            
            if (shelf === this.targetLocation.shelf) {
                btn.classList.add('selected');
                this.selectedCoordinates.shelf = shelf;
            }

            btn.addEventListener('click', () => {
                document.querySelectorAll('#shelfContainer .nav-option').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                this.selectedCoordinates.shelf = shelf;
                this.updateBreadcrumb();
                this.renderVolumeLevel();
                this.showNextLevel('volume');
            });

            shelfContainer.appendChild(btn);
        }
    }

    /**
     * Render volume selection level
     */
    renderVolumeLevel() {
        const volumeContainer = document.getElementById('volumeContainer');
        volumeContainer.innerHTML = '';

        // Show 10 volume options centered around the target
        const targetVolume = this.targetLocation.volume;
        const options = [];
        
        for (let i = -4; i <= 5; i++) {
            let volNum = targetVolume + i;
            if (volNum < 0) volNum += 32;
            if (volNum >= 32) volNum -= 32;
            options.push(volNum);
        }

        options.forEach(volNum => {
            const btn = document.createElement('button');
            btn.className = 'nav-option';
            btn.innerHTML = `<span class="option-label">VOL</span><span class="option-value">${String(volNum).padStart(2, '0')}</span>`;
            
            if (volNum === targetVolume) {
                btn.classList.add('selected');
                this.selectedCoordinates.volume = volNum;
            }

            btn.addEventListener('click', () => {
                document.querySelectorAll('#volumeContainer .nav-option').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                this.selectedCoordinates.volume = volNum;
                this.updateBreadcrumb();
                this.renderPageLevel();
                this.showNextLevel('page');
            });

            volumeContainer.appendChild(btn);
        });
    }

    /**
     * Render page selection level
     */
    renderPageLevel() {
        const pageContainer = document.getElementById('pageContainer');
        pageContainer.innerHTML = '';

        // Show 10 page options centered around the target
        const targetPage = this.targetLocation.page;
        const options = [];
        
        for (let i = -4; i <= 5; i++) {
            let pageNum = targetPage + i;
            if (pageNum < 0) pageNum += 410;
            if (pageNum >= 410) pageNum -= 410;
            options.push(pageNum);
        }

        options.forEach(pageNum => {
            const btn = document.createElement('button');
            btn.className = 'nav-option';
            btn.innerHTML = `<span class="option-label">PAGE</span><span class="option-value">${String(pageNum).padStart(3, '0')}</span>`;
            
            if (pageNum === targetPage) {
                btn.classList.add('selected');
                this.selectedCoordinates.page = pageNum;
            }

            btn.addEventListener('click', () => {
                document.querySelectorAll('#pageContainer .nav-option').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                this.selectedCoordinates.page = pageNum;
                this.updateBreadcrumb();
                this.displaySelectedPage();
            });

            pageContainer.appendChild(btn);
        });
    }

    /**
     * Show next level in the navigation tree
     */
    showNextLevel(level) {
        // Hide all levels
        document.getElementById('hexagonLevel').classList.add('hidden');
        document.getElementById('wallLevel').classList.add('hidden');
        document.getElementById('shelfLevel').classList.add('hidden');
        document.getElementById('volumeLevel').classList.add('hidden');
        document.getElementById('pageLevel').classList.add('hidden');

        // Show the requested level
        const levelElement = document.getElementById(level + 'Level');
        if (levelElement) {
            levelElement.classList.remove('hidden');
        }
    }

    /**
     * Update breadcrumb navigation
     */
    updateBreadcrumb() {
        const breadcrumbItems = {
            breadcrumbHex: this.selectedCoordinates.hex !== null ? String(this.selectedCoordinates.hex).padStart(4, '0') : 'Hexagon',
            breadcrumbWall: this.selectedCoordinates.wall !== null ? String(this.selectedCoordinates.wall) : 'Wall',
            breadcrumbShelf: this.selectedCoordinates.shelf !== null ? String(this.selectedCoordinates.shelf) : 'Shelf',
            breadcrumbVolume: this.selectedCoordinates.volume !== null ? String(this.selectedCoordinates.volume).padStart(2, '0') : 'Volume',
            breadcrumbPage: this.selectedCoordinates.page !== null ? String(this.selectedCoordinates.page).padStart(3, '0') : 'Page'
        };

        Object.entries(breadcrumbItems).forEach(([id, text]) => {
            const el = document.getElementById(id);
            if (el) {
                el.textContent = text;
            }
        });
    }

    /**
     * Display the selected page content
     */
    displaySelectedPage() {
        const location = {
            hex: String(this.selectedCoordinates.hex).padStart(4, '0'),
            wall: this.selectedCoordinates.wall,
            shelf: this.selectedCoordinates.shelf,
            volume: this.selectedCoordinates.volume,
            page: this.selectedCoordinates.page
        };

        // Hide navigation tree, show book card
        document.getElementById('navigationTree').style.display = 'none';
        const bookCard = document.getElementById('bookCard');
        bookCard.style.display = 'block';

        const title = this.searchTerm ? `"${this.searchTerm}" - Search Result` : 'Library Discovery';
        
        // Check if this location matches the essay's location
        const isEssay = this.essayLocation &&
                        this.selectedCoordinates.hex === this.essayLocation.hex &&
                        this.selectedCoordinates.wall === this.essayLocation.wall &&
                        this.selectedCoordinates.shelf === this.essayLocation.shelf &&
                        this.selectedCoordinates.volume === this.essayLocation.volume &&
                        this.selectedCoordinates.page === this.essayLocation.page;
        
        // Use actual essay text if at essay location, otherwise use demo content
        const content = isEssay ? this.getFeaturedTranscript() : this.generateDemoPageContent();
        
        this.currentBook = {
            title: isEssay ? 'Library of Babel — A Unit on Meaning, Language, and Infinity' : title,
            location: location,
            content: content,
            searchTerm: this.searchTerm,
            isEssay: isEssay
        };

        this.updateBookDisplay();
    }

    /**
     * Reset navigation and go back to tree
     */
    resetNavigation() {
        this.currentNavigationLevel = 'hexagon';
        this.selectedCoordinates = {
            hex: null,
            wall: null,
            shelf: null,
            volume: null,
            page: null
        };

        document.getElementById('navigationTree').style.display = 'block';
        document.getElementById('bookCard').style.display = 'none';
        
        this.renderHexagonLevel();
        this.showNextLevel('hexagon');
        this.updateBreadcrumb();
    }

    /**
     * Generate demo page content (looks like a library page)
     */
    generateDemoPageContent() {
        const samples = [
            `qwertyuiopasdfghjklzxcvbnm mnbvcxzlkjhgfdsaqwertyuiop
poiuytrewqasdfghjklmnbvcxz zxcvbnmlkjhgfdsaqwertyuiop
qazwsxedcrfvtgbyhnujmiklopwertyuiopasdfghjklzxcvbnm
mlkjhgfdsaqwertyuiopzxcvbnmasdfghjklqwertyuiopmlokn
zyxwvutsrqponmlkjihgfedcbazxcvbnmasdfghjklqwertyuiop`,

            `abcdefghijklmnopqrstuvwxyz zyxwvutsrqponmlkjihgfedcba
mnbvcxzasdfghjklqwertyuiopasdfghjklqwertyuiopmnbvcxz
qwertyuiopasdfghjklzxcvbnm mnbvcxzlkjhgfdsaqwertyuiop
jkluiopasdfghjkllkjhgfdsaqwertyuiopasdfghjklmnbvcxz
zxcvbnmasdfghjklqwertyuioppoiuytrewqasdfghjklmnbvcxz`,

            `thequickbrownfoxjumpsoverthelazydog dogyzalehterov
spmujxofnworbbkcuqehtabcdefghijklmnopqrstuvwxyz and
morewordsbutscrambleduplikethepagesoftheinfiniteli
braryofbabelwhichcontainseverycombinationofletters
thatalreadyexistintheuniverseforallofeternity today`,

            `zyxwvutsrqponmlkjihgfedcbaabcdefghijklmnopqrstuvwxyz
asdfghjklqwertyuiopmnbvcxzmnbvcxzqwertyuiopasdfghjkl
iuytrewqzxcvbnmasdfghjklqwertyuiopmnbvcxzasdfghjkl
qwertyuiopasdfghjklmnbvcxzasdfghjklqwertyuiopmnbvcxz
mnbvcxzasdfghjklqwertyuiopzxcvbnmasdfghjklqwertyui`,

            `poiuytrewqlkjhgfdsamnbvcxzqwertyuiopasdfghjklmnbvcxz
zxcvbnmasdfghjklqwertyuiopqwertyuiopasdfghjklmnbvcxz
abcdefghijklmnopqrstuvwxyzzyxwvutsrqponmlkjihgfedcba
asdfghjklqwertyuiopmnbvcxzmnbvcxzqwertyuiopasdfghjkl
qazwsxedcrfvtgbyhnujmikloplkjhgfdsaqwertyuiopmnbvcxz`
        ];

        // Pick a random sample
        const randomIndex = Math.floor(Math.random() * samples.length);
        let content = samples[randomIndex];

        // Pad to fill the display (approximately 40 lines × 80 chars)
        while (content.length < 3200) {
            content += '\n' + samples[Math.floor(Math.random() * samples.length)];
        }

        return content.substring(0, 3200);
    }

    /**
     * Show library statistics
     */
    showStats() {
        alert(
            'The Library of Babel Statistics:\n\n' +
            '• Total Hexagons: ∞ (Infinite)\n' +
            '• Books per Hexagon: 43,200\n' +
            '• Shelves per Hexagon: 5\n' +
            '• Volumes per Shelf: 32\n' +
            '• Pages per Volume: 410\n' +
            '• Characters per Line: 80\n' +
            '• Lines per Page: 40\n' +
            '• Character Set: 25 letters + period + comma + space\n\n' +
            'According to Borges: "Everything is there—the detailed history of the future, autobiographies of the archangels, faithful catalogues of the Library, thousands and thousands of false catalogues, the demonstration of the falsity of those catalogues, the demonstration of the falsity of the true catalogue..."'
        );
    }

    /**
     * Share current book location to clipboard
     */
    shareBook() {
        if (!this.currentBook) {
            alert('No book to share.');
            return;
        }

        const location = this.currentBook.location;
        const shareText = `📚 Found in The Library of Babel:\n\n` +
            `Title: ${this.currentBook.title}\n` +
            `Location: Hexagon ${location.hex} • Wall ${location.wall} • Shelf ${location.shelf} • Volume ${String(location.volume).padStart(2, '0')} • Page ${String(location.page).padStart(3, '0')}\n\n` +
            `"The Library exists ab æterno." - Jorge Luis Borges`;

        navigator.clipboard.writeText(shareText).then(() => {
            alert('Location copied to clipboard!');
        }).catch(() => {
            alert('Failed to copy to clipboard.');
        });
    }

    /**
     * Update the book display section
     */
    updateBookDisplay() {
        if (!this.currentBook) return;

        const location = this.currentBook.location;
        
        document.getElementById('bookTitle').textContent = this.currentBook.title;
        
        // Format location display
        let locationText = `Hexagon ${location.hex} • Wall ${location.wall} • Shelf ${location.shelf} • Volume ${String(location.volume).padStart(2, '0')} • Page ${String(location.page).padStart(3, '0')}`;
        
        document.getElementById('bookLocation').textContent = locationText;
        document.getElementById('bookContent').textContent = this.currentBook.content;

        // Show book display section
        document.getElementById('book-display').style.display = 'block';
    }

    /**
     * Display welcome book on page load (but don't show it)
     */
    displayWelcomeBook() {
        // Keep a welcome book ready but don't display it
        this.currentBook = {
            title: 'Introduction to The Library',
            location: { hex: '0000', wall: 0, shelf: 0, volume: 0, page: 0 },
            content: this.generateWelcomeContent(),
            searchTerm: null
        };
        // Don't call updateBookDisplay() - let user initiate search/explore
    }

    /**
     * Generate welcome/introduction text
     */
    generateWelcomeContent() {
        const intro = `"The Universe (which others call the Library) is composed of an 
indefinite and perhaps infinite number of hexagonal galleries, with vast air shafts 
between, surrounded by very low railings. From any of the hexagons one can see, 
interminably, the upper and lower floors. The distribution of the galleries is 
invariable. Twenty shelves, thirty-two books each, four hundred and ten pages each, 
forty lines each, eighty letters each. I have taken the trouble to verify all this."

- Jorge Luis Borges, "The Library of Babel" (1941)

Welcome to an interactive exploration of Borges' infinite library. Search for any 
text, and the library will generate its location within the infinite structure. 
Then navigate through the library hierarchy to discover what exists at that location.

Try searching for a word or phrase to begin your exploration.`;

        return intro.padEnd(3200, ' ').substring(0, 3200);
    }
}

// Initialize the library when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.library = new LibraryOfBabel();
});
