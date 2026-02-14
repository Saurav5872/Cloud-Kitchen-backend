const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');
const cloudinary = require('../config/cloudinary');

// @route   GET /api/products
// @desc    Get all products
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category ? { category } : {};
    
    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/products/:id
// @desc    Get single product
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/products
// @desc    Create product (Admin only)
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { name, category, price, description, image, images, type, available } = req.body;

    // Validate required fields
    if (!name || !category || !price || !description || !image || !type) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const product = new Product({
      name,
      category,
      price,
      description,
      image,
      images: images || [],
      type,
      available: available !== undefined ? available : true
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// @route   PUT /api/products/:id
// @desc    Update product (Admin only)
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const { name, category, price, description, image, images, type, available } = req.body;

    product.name = name || product.name;
    product.category = category || product.category;
    product.price = price !== undefined ? price : product.price;
    product.description = description || product.description;
    product.image = image || product.image;
    product.images = images !== undefined ? images : product.images;
    product.type = type || product.type;
    product.available = available !== undefined ? available : product.available;

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete product (Admin only)
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/products/upload
// @desc    Upload single or multiple images to Cloudinary
// @access  Private
router.post('/upload', protect, async (req, res) => {
  try {
    if (!req.files || !req.files.images) {
      return res.status(400).json({ message: 'No images uploaded' });
    }

    const files = Array.isArray(req.files.images) 
      ? req.files.images 
      : [req.files.images];

    const uploadPromises = files.map(file => 
      cloudinary.uploader.upload(file.tempFilePath, {
        folder: 'cloud-kitchen',
        resource_type: 'auto'
      })
    );

    const results = await Promise.all(uploadPromises);
    const urls = results.map(result => result.secure_url);

    res.json({ 
      urls,
      url: urls[0] // For backward compatibility
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      message: 'Image upload failed', 
      error: error.message 
    });
  }
});

module.exports = router;
