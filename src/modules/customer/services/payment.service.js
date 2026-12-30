
import Stripe from "stripe";
import { ObjectId } from "mongodb";
import { getRequestCollection } from "../models/request.model.js";
import { getPaymentCollection } from "../models/payment.model.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const createCheckoutSession = async (authenticatedUser, requestId) => {
  if (!ObjectId.isValid(requestId)) {
    throw new Error("Invalid Request ID!");
  }

  if (!ObjectId.isValid(authenticatedUser.id)) {
    throw new Error("Invalid Customer ID!");
  }

  const requestsCollection = getRequestCollection();
  const paymentsCollection = getPaymentCollection();

  const request = await requestsCollection.findOne({
    _id: new ObjectId(requestId),
    "customer.userId": new ObjectId(authenticatedUser.id),
  });

  if (!request) {
    throw new Error("Request not found!");
  }

  if (request.status !== "AWAITING_PAYMENT") {
    throw new Error("This request is not ready for payment!");
  }

  if (request.paymentStatus === "PAID") {
    throw new Error("This request is already paid!");
  }

  const finalFee = Number(request.finalFee);

  if (!Number.isFinite(finalFee) || finalFee <= 0) {
    throw new Error("Invalid final fee!");
  }

  const exchangeRate = Number(process.env.BDT_TO_USD_RATE);

  if (!exchangeRate || exchangeRate <= 0) {
    throw new Error("Invalid currency exchange rate!");
  }

  const stripeAmount = Math.round(finalFee * exchangeRate * 100);

  if (stripeAmount < 50) {
    throw new Error(
      "Payment amount is below Stripe's minimum. Please increase the category unit price and create a new request!"
    );
  }

  const existingPayment = await paymentsCollection.findOne({
    requestId: request._id,
    status: "PENDING",
  });

  if (existingPayment?.checkoutUrl) {
    return { url: existingPayment.checkoutUrl };
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    allowed_payment_method_types: ["card"],
    customer_email: request.customer.email,
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `Waste Collection Request ${request.requestNumber}`,
          },
          unit_amount: stripeAmount,
        },
        quantity: 1,
      },
    ],
    metadata: {
      requestId: request._id.toString(),
      customerId: authenticatedUser.id,
    },
    payment_intent_data: {
      metadata: {
        requestId: request._id.toString(),
        customerId: authenticatedUser.id,
      },
    },
    success_url: `${process.env.CLIENT_URL}/dashboard/payment-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.CLIENT_URL}/dashboard/requests/${requestId}?payment=cancelled`,
  });

  await paymentsCollection.insertOne({
    requestId: request._id,
    customerId: new ObjectId(authenticatedUser.id),
    requestNumber: request.requestNumber,
    finalFeeBDT: finalFee,
    stripeAmountUSD: stripeAmount / 100,
    stripeCurrency: "usd",
    stripeSessionId: session.id,
    checkoutUrl: session.url,
    status: "PENDING",
    createdAt: new Date(),
  });

  await requestsCollection.updateOne(
    { _id: request._id },
    {
      $set: {
        paymentStatus: "PENDING",
        updatedAt: new Date(),
      },
    }
  );

  return { url: session.url };
};

// Get Customer Payment History
const getMyPayments = async (authenticatedUser) => {
  if (!ObjectId.isValid(authenticatedUser.id)) {
    throw new Error("Invalid Customer ID!");
  }

  const paymentsCollection = getPaymentCollection();

  const payments = await paymentsCollection
    .find({
      customerId: new ObjectId(authenticatedUser.id),
    })
    .sort({ createdAt: -1 })
    .toArray();

  return payments;
};

// Verify Customer Payment Status
const getPaymentStatus = async (authenticatedUser, sessionId) => {
  if (!ObjectId.isValid(authenticatedUser.id)) {
    throw new Error("Invalid Customer ID!");
  }

  if (!sessionId) {
    throw new Error("Stripe Session ID is required!");
  }

  const paymentsCollection = getPaymentCollection();

  const payment = await paymentsCollection.findOne({
    stripeSessionId: sessionId,
    customerId: new ObjectId(authenticatedUser.id),
  });

  if (!payment) {
    throw new Error("Payment record not found!");
  }

  return {
    requestNumber: payment.requestNumber,
    amount: payment.finalFeeBDT,
    status: payment.status,
    paidAt: payment.paidAt || null,
  };
};

export {
  createCheckoutSession,
  getMyPayments,
  getPaymentStatus,
};
