const mongoose = require('mongoose');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

const isReplicaSetUnsupportedError = (err) =>
  err &&
  (String(err.message).includes('Transaction numbers are only allowed on a replica set') ||
    String(err.message).includes('not supported') ||
    err.code === 20);

/**
 * Atomically deducts stock for all order items.
 * Uses MongoDB transactions when supported (Atlas / replica set), and falls back to
 * atomic conditional updates with compensating rollback on standalone MongoDB instances.
 */
const deductStockAndExecute = async (itemsSnapshot, workFn) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      for (const item of itemsSnapshot) {
        const updated = await Product.findOneAndUpdate(
          {
            _id: item.productId,
            isActive: true,
            stock: { $gte: item.totalProductUnits },
          },
          {
            $inc: {
              stock: -item.totalProductUnits,
              popularityCount: item.totalProductUnits,
            },
          },
          { new: true, session }
        );

        if (!updated) {
          throw new AppError(
            `Insufficient stock or inactive product for "${item.name}".`,
            400
          );
        }
      }
      result = await workFn(session);
    });
    return result;
  } catch (err) {
    if (!isReplicaSetUnsupportedError(err)) {
      throw err;
    }

    // Standalone MongoDB fallback: conditional atomic updates with manual compensation
    const deducted = [];
    try {
      for (const item of itemsSnapshot) {
        const updated = await Product.findOneAndUpdate(
          {
            _id: item.productId,
            isActive: true,
            stock: { $gte: item.totalProductUnits },
          },
          {
            $inc: {
              stock: -item.totalProductUnits,
              popularityCount: item.totalProductUnits,
            },
          },
          { new: true }
        );

        if (!updated) {
          throw new AppError(
            `Insufficient stock or inactive product for "${item.name}".`,
            400
          );
        }
        deducted.push(item);
      }

      return await workFn(null);
    } catch (innerErr) {
      // Compensate any deducted stock on failure
      for (const item of deducted) {
        await Product.updateOne(
          { _id: item.productId },
          {
            $inc: {
              stock: item.totalProductUnits,
              popularityCount: -item.totalProductUnits,
            },
          }
        );
      }
      throw innerErr;
    }
  } finally {
    await session.endSession();
  }
};

/**
 * Restores stock when an order is cancelled or rejected.
 */
const restoreStock = async (itemsSnapshot) => {
  for (const item of itemsSnapshot) {
    await Product.updateOne(
      { _id: item.productId },
      {
        $inc: {
          stock: item.totalProductUnits,
        },
      }
    );
  }
};

module.exports = {
  deductStockAndExecute,
  restoreStock,
};
