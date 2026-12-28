
import Stripe from "stripe";
import { ObjectId } from "mongodb";
import { getDB } from "../../../config/db.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const handleStripeWebhook = async (req, res) => {
  const signature = req.headers["stripe-signature"];

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  try {
    const db = getDB();
    const paymentsCollection = db.collection("payments");
    const requestsCollection = db.collection("requests");

    // Successful Payment
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;

      if (session.payment_status !== "paid") {
        return res.status(200).json({ received: true });
      }

      const payment = await paymentsCollection.findOne({
        stripeSessionId: session.id,
      });

      if (!payment) {
        return res.status(404).json({
          message: "Payment record not found!",
        });
      }

      await paymentsCollection.updateOne(
        { _id: payment._id, status: "PENDING" },
        {
          $set: {
            status: "PAID",
            paidAt: new Date(),
            updatedAt: new Date(),
          },
        }
      );

      await requestsCollection.updateOne(
        {
          _id: payment.requestId,
          paymentStatus: "PENDING",
        },
        {
          $set: {
            paymentStatus: "PAID",
            status: "PAID",
            updatedAt: new Date(),
          },
        }
      );
    }

    // Failed Payment
    if (event.type === "payment_intent.payment_failed") {
      const paymentIntent = event.data.object;
      const requestId = paymentIntent.metadata?.requestId;

      if (requestId && ObjectId.isValid(requestId)) {
        const payment = await paymentsCollection.findOne({
          requestId: new ObjectId(requestId),
          status: "PENDING",
        });

        if (payment) {
          // Expire the old Checkout Session
          const session = await stripe.checkout.sessions.retrieve(
            payment.stripeSessionId
          );

          if (session.status === "open") {
            await stripe.checkout.sessions.expire(
              payment.stripeSessionId
            );
          }

          await paymentsCollection.updateOne(
            { _id: payment._id, status: "PENDING" },
            {
              $set: {
                status: "FAILED",
                failedAt: new Date(),
                updatedAt: new Date(),
              },
            }
          );

          await requestsCollection.updateOne(
            {
              _id: payment.requestId,
              paymentStatus: "PENDING",
            },
            {
              $set: {
                paymentStatus: "FAILED",
                updatedAt: new Date(),
              },
            }
          );
        }
      }
    }

    // Expired Checkout Session
    if (event.type === "checkout.session.expired") {
      const session = event.data.object;

      const payment = await paymentsCollection.findOne({
        stripeSessionId: session.id,
        status: "PENDING",
      });

      if (payment) {
        await paymentsCollection.updateOne(
          { _id: payment._id, status: "PENDING" },
          {
            $set: {
              status: "FAILED",
              failedAt: new Date(),
              updatedAt: new Date(),
            },
          }
        );

        await requestsCollection.updateOne(
          {
            _id: payment.requestId,
            paymentStatus: "PENDING",
          },
          {
            $set: {
              paymentStatus: "FAILED",
              updatedAt: new Date(),
            },
          }
        );
      }
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Stripe Webhook Error:", error);

    return res.status(500).json({
      message: "Webhook processing failed!",
    });
  }
};

export { handleStripeWebhook };
