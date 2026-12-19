const Customer = require("../models/Customer");
const Order = require("../models/Order");
const { LOYALTY_SLOTS, LOYALTY_MIN_BILL } = require("../config/constants");
const { todayIST } = require("../utils/dates");

// Called when an order is marked paid.
// Rules: one stamp per paid order, max one stamp per day, 6 stamps = 1 reward.
async function awardStamp(order) {
  if (order.stampGiven) return { stampAdded: false };
  if (order.total < LOYALTY_MIN_BILL) {
    return { stampAdded: false, reason: "Bill is below the minimum for a stamp" };
  }

  const today = todayIST();
  const customer = await Customer.findOneAndUpdate(
    { _id: order.customer, lastStampDate: { $ne: today } },
    { $inc: { stamps: 1 }, $set: { lastStampDate: today } },
    { returnDocument: "after" }
  );
  if (!customer) return { stampAdded: false, reason: "Already got a stamp today" };

  let stamps = customer.stamps;
  let rewardEarned = false;
  if (stamps >= LOYALTY_SLOTS) {
    await Customer.updateOne(
      { _id: customer._id },
      { $set: { stamps: 0 }, $inc: { rewardsAvailable: 1 } }
    );
    stamps = 0;
    rewardEarned = true;
  }

  await Order.updateOne({ _id: order._id }, { $set: { stampGiven: true } });
  return { stampAdded: true, stamps, slots: LOYALTY_SLOTS, rewardEarned };
}

module.exports = { awardStamp };
