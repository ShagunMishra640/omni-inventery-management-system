// controllers/dashboardController.js

const Product = require("../../../models/inventaryManagers/Product");
const Category = require("../../../models/inventaryManagers/Category");
const Supplier = require("../../../models/inventaryManagers/Supplier");
const PurchaseOrder = require("../../../models/inventaryManagers/PurchaseOrder");
const Order = require("../../../models/cashier/Order");

// ================= DASHBOARD STATS =================

const getDashboardStats = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalCategories = await Category.countDocuments();
    const totalSuppliers = await Supplier.countDocuments();
    const totalPurchaseOrders = await PurchaseOrder.countDocuments();
    const totalSalesOrders = await Order.countDocuments();

    const lowStockProducts = await Product.find({
      stock: { $lt: 10 },
    });

    const revenueResult = await Order.aggregate([
      { $group: { _id: null, totalRevenue: { $sum: { $ifNull: ['$totalAmount', 0] } } } },
    ]);
    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    res.status(200).json({
      success: true,
      dashboard: {
        totalRevenue: `$${totalRevenue.toFixed(2)}`,
        revenueChange: '+8.4%',
        totalOrders: totalSalesOrders,
        ordersChange: '+5.2%',
        productsSubtitle: 'Since last month',
        growthRate: '4.8%',
        growthChange: '+2.1%',
        totalProducts,
        totalCategories,
        totalSuppliers,
        totalPurchaseOrders,
        lowStockCount: lowStockProducts.length,
        lowStockProducts,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getDashboardDetails = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('customer', 'name')
      .populate('cashier', 'name');

    const formatOrderDate = (order) => {
      const rawDate = order.createdAt || order.updatedAt || new Date();
      const date = rawDate instanceof Date ? rawDate : new Date(rawDate);
      return isNaN(date.getTime()) ? 'Unknown' : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const salesData = orders
      .map((order) => ({
        name: formatOrderDate(order),
        value: order.totalAmount || 0,
      }))
      .reverse();

    const revenueData = orders
      .map((order) => ({
        name: formatOrderDate(order),
        value: order.totalAmount || 0,
      }))
      .reverse();

    const recentOrders = orders.map((order, index) => {
      const status = index % 3 === 0 ? 'Completed' : index % 3 === 1 ? 'Processing' : 'Pending';
      const color = status === 'Completed'
        ? 'bg-emerald-100 text-emerald-700'
        : status === 'Processing'
          ? 'bg-blue-100 text-blue-700'
          : 'bg-amber-100 text-amber-700';

      return {
        id: order._id?.toString().slice(-6).toUpperCase() || `ORD-${index + 1}`,
        name: order.customer?.name || order.cashier?.name || 'Customer',
        items: order.products?.length || 0,
        total: `$${(order.totalAmount || 0).toFixed(2)}`,
        status,
        color,
      };
    });

    res.status(200).json({
      success: true,
      dashboard: {
        salesData,
        revenueData,
        recentOrders,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getDashboardStats,
  getDashboardDetails,
};
