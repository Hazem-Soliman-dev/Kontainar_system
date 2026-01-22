// Node.js script to convert products.js to products.json
// Run with: node convert-products.js

const fs = require('fs');
const path = require('path');

// Read the products.js file
const productsJsPath = path.join(__dirname, 'data', 'products.js');
const productsJsonPath = path.join(__dirname, 'data', 'products.json');

console.log('Reading products.js...');
const content = fs.readFileSync(productsJsPath, 'utf8');

// Extract all product arrays by evaluating the JS (in a safe way)
// We'll use a simple approach: extract all product objects
try {
    // Remove export statements and convert to a module we can require
    const moduleContent = content
        .replace(/export const /g, 'const ')
        .replace(/export default /g, 'const defaultExport = ');
    
    // Write a temporary file
    const tempFile = path.join(__dirname, 'temp-products.js');
    fs.writeFileSync(tempFile, moduleContent + '\n\nmodule.exports = { allProducts };');
    
    // Require and extract
    delete require.cache[require.resolve('./temp-products.js')];
    const { allProducts } = require('./temp-products.js');
    
    // Clean up temp file
    fs.unlinkSync(tempFile);
    
    // Convert to JSON-friendly format
    const products = allProducts.map((product, index) => {
        const mapped = {
            id: product.id || index + 1,
            title: product.title || '',
            title_en: product.title || '',
            title_ar: '', // Will need translation
            price: product.price || 0,
            old_price: product.oldPrice || null,
            img_src: product.imgSrc || product.img || '',
            img_hover_src: product.imgHoverSrc || null,
            brand: product.brand || '',
            is_available: product.isAvailable !== undefined ? product.isAvailable : true,
            filter_categories: product.filterCategories || [],
            description_en: product.description || '',
            description_ar: '',
            stock: product.stock || rand(10, 100),
            colors: product.colors || [],
            sizes: product.sizes || [],
            categories: product.categories || [],
        };
        
        return mapped;
    });
    
    // Write JSON file
    fs.writeFileSync(productsJsonPath, JSON.stringify(products, null, 2));
    console.log(`Successfully converted ${products.length} products to products.json`);
    
} catch (error) {
    console.error('Error converting products:', error.message);
    process.exit(1);
}

function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

